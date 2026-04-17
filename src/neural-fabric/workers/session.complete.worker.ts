import { AppointmentStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";

const sessionCompletePayloadSchema = z.object({
  salonId: z.string().min(1),
  appointmentId: z.string().min(1),
  clientId: z.string().min(1),
});

/**
 * Strangler spine: first real step after visit lock (appointment → COMPLETED).
 * Add session-close cascade (EMPIRE, INK, RAMP, …) here or via sub-queues.
 */
export async function runSessionComplete(raw: unknown): Promise<void> {
  const parsed = sessionCompletePayloadSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("[neural-fabric] session.complete invalid payload", parsed.error.flatten());
    throw new Error("INVALID_SESSION_COMPLETE_PAYLOAD");
  }

  const { salonId, appointmentId, clientId } = parsed.data;

  const row = await prisma.appointment.findFirst({
    where: { id: appointmentId, salonId },
    select: { id: true, status: true, clientId: true },
  });

  if (!row) {
    console.warn("[neural-fabric] session.complete appointment not found", { appointmentId, salonId });
    return;
  }

  if (row.clientId !== clientId) {
    console.error("[neural-fabric] session.complete clientId mismatch", {
      appointmentId,
      expected: row.clientId,
      got: clientId,
    });
    throw new Error("SESSION_COMPLETE_CLIENT_MISMATCH");
  }

  if (row.status !== AppointmentStatus.COMPLETED) {
    console.warn("[neural-fabric] session.complete skipped — not COMPLETED", {
      appointmentId,
      status: row.status,
    });
    return;
  }

  console.log("[neural-fabric] session.complete ok", { salonId, appointmentId, clientId });
}
