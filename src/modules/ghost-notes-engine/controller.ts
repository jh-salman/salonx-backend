import type { Request, Response } from "express";
import { HttpError } from "../../middleware/http-error.js";
import { sendEnginePulse } from "../engine-pulse.js";
import { ghostNotesEngineService } from "./service.js";

export const ghostNotesController = {
  async getPulse(req: Request, res: Response) {
    const salonId = req.salonId?.trim();
    if (!salonId) {
      throw new HttpError(400, "SALON_REQUIRED", "Missing salon context");
    }
    const metrics = await ghostNotesEngineService.getPulseMetrics(salonId);
    const status =
      metrics.bookedActive > 0 ? ("WARM" as const) : metrics.completedLast7d > 0 ? ("ACTIVE" as const) : ("IDLE" as const);
    sendEnginePulse(res, "GHOST_NOTES", { status, metrics });
  },
};
