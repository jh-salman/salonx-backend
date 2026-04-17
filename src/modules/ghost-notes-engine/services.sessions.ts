import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";
import { publish } from "../../neural-fabric/publisher.js";
import { EVENTS } from "../../neural-fabric/events.js";
import { appointmentService } from "../appointment/services.appointment.js";
import type { PatchAppointmentNested, PatchAppointmentScalars } from "../appointment/services.appointment.js";
import { ghostNotesQueries } from "./queries.js";
import { ghostNotesAiRules } from "./services.ai.js";

export const ghostNotesSessionsService = {
  /**
   * `GET /sessions/:appointment_id` — Screen 2 payload (Ghost Notes).
   * **Session id === appointment id** (Prisma `Appointment`).
   */
  async getPayload(salonId: string, appointmentId: string) {
    const appointment = await ghostNotesQueries.findAppointmentForGhostNotes(salonId, appointmentId);
    if (!appointment) {
      throw new HttpError(404, "NOT_FOUND", "Session not found");
    }

    const prior = await ghostNotesQueries.findPriorCompletedVisit(
      salonId,
      appointment.clientId,
      appointment.id,
      appointment.startAt,
    );

    const priorVisitSummary = prior
      ? {
          appointmentId: prior.id,
          startAt: prior.startAt.toISOString(),
          serviceNames: prior.services.map((s) => s.nameSnapshot),
          notesSnippet: (prior.consultation?.personalNotes ?? "").slice(0, 280),
        }
      : null;

    /** Fast path — rule-based. Use `POST /api/v1/ai/followup-questions` for ChatGPT when `OPENAI_API_KEY` is set. */
    const followUpQuestions = ghostNotesAiRules.followUpQuestions({
      last_service: appointment.services[0]?.nameSnapshot,
      formula_notes: appointment.consultation?.techniqueNotes?.join("\n"),
      client_notes: appointment.consultation?.personalNotes,
    });

    return {
      sessionId: appointment.id,
      appointmentId: appointment.id,
      engine: "GHOST_NOTES" as const,
      client: appointment.client,
      appointment,
      priorVisitSummary,
      followUpQuestions,
    };
  },

  async patch(
    salonId: string,
    sessionId: string,
    body: PatchAppointmentScalars & PatchAppointmentNested,
  ) {
    const existing = await prisma.appointment.findFirst({
      where: { id: sessionId, salonId },
      select: { status: true },
    });
    if (!existing) {
      throw new HttpError(404, "NOT_FOUND", "Session not found");
    }
    if (existing.status === AppointmentStatus.COMPLETED) {
      throw new HttpError(409, "SESSION_LOCKED", "Visit is complete; session is read-only");
    }
    return appointmentService.update(salonId, sessionId, body);
  },

  async complete(salonId: string, sessionId: string) {
    const row = await prisma.appointment.findFirst({
      where: { id: sessionId, salonId },
      select: { id: true, status: true, clientId: true },
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Session not found");
    }
    if (row.status === AppointmentStatus.COMPLETED) {
      return { alreadyCompleted: true as const, appointmentId: row.id };
    }

    await appointmentService.update(salonId, sessionId, { status: AppointmentStatus.COMPLETED });

    await publish(EVENTS.SESSION_COMPLETE, {
      salonId,
      appointmentId: sessionId,
      clientId: row.clientId,
    });

    return {
      alreadyCompleted: false as const,
      appointmentId: sessionId,
      engineDispatchQueued: ["INK", "EMPIRE", "RAMP", "SIGNAL", "MUSE", "AFTERBURNER", "SKINZ", "DIAL"] as const,
    };
  },
};
