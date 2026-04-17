import type { Request, Response } from "express";
import { z } from "zod";
import { HttpError } from "../../middleware/http-error.js";
import { appointmentPatchBodySchema } from "../appointment/controllers.appointment.js";
import { ghostNotesSessionsService } from "./services.sessions.js";

const appointmentIdParam = z.object({ appointmentId: z.string().cuid() });
const sessionIdParam = z.object({ sessionId: z.string().cuid() });

export const ghostNotesSessionsController = {
  async get(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = appointmentIdParam.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    const data = await ghostNotesSessionsService.getPayload(salonId, parsed.data.appointmentId);
    res.json({ data });
  },

  async patch(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const paramsParsed = sessionIdParam.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }
    const bodyParsed = appointmentPatchBodySchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);
    }
    const row = await ghostNotesSessionsService.patch(salonId, paramsParsed.data.sessionId, bodyParsed.data);
    res.json({ data: row });
  },

  async complete(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const paramsParsed = sessionIdParam.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }
    const result = await ghostNotesSessionsService.complete(salonId, paramsParsed.data.sessionId);
    res.json({ data: result });
  },
};
