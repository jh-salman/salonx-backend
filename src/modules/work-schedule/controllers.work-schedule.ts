import type { Request, Response } from "express";
import { DayOfWeek } from "@prisma/client";
import { z } from "zod";
import { workScheduleService } from "./services.work-schedule.js";
import { HttpError } from "../../middleware/http-error.js";

const userIdParamSchema = z.object({
  userId: z.string().cuid(),
});

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Expected HH:mm (24h)");

const daySlotSchema = z.object({
  dayOfWeek: z.nativeEnum(DayOfWeek),
  available: z.boolean(),
  startTime: hhmm.optional(),
  endTime: hhmm.optional(),
});

const putBodySchema = z.object({
  days: z.array(daySlotSchema).max(7),
});

export const workScheduleController = {
  async getMine(req: Request, res: Response) {
    const salonId = req.salonId;
    const userId = req.auth?.user.id;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    if (!userId) {
      throw new HttpError(401, "UNAUTHORIZED", "Authentication required");
    }

    const rows = await workScheduleService.listForUser(salonId, userId);
    res.json({ data: rows });
  },

  async putMine(req: Request, res: Response) {
    const salonId = req.salonId;
    const userId = req.auth?.user.id;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    if (!userId) {
      throw new HttpError(401, "UNAUTHORIZED", "Authentication required");
    }

    const parsed = putBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const rows = await workScheduleService.replaceWeek(salonId, userId, parsed.data.days);
    res.json({ data: rows });
  },

  /** OWNER / ADMIN only — stylist must belong to the salon. */
  async getMember(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const paramsParsed = userIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }

    const rows = await workScheduleService.listForUser(salonId, paramsParsed.data.userId);
    res.json({ data: rows });
  },
};
