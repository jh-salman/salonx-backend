import type { Request, Response } from "express";
import { z } from "zod";
import { HttpError } from "../../middleware/http-error.js";
import { ghostNotesAiService } from "./services.ai.js";

const followUpSchema = z.object({
  last_service: z.string().max(500).optional(),
  days_since_last_visit: z.number().int().min(0).max(3650).optional(),
  formula_notes: z.string().max(10000).optional(),
  client_notes: z.string().max(20000).optional(),
});

const careSchema = z.object({
  services_performed: z.array(z.string().max(300)).max(30).optional(),
  back_bar_products: z.array(z.string().max(300)).max(30).optional(),
  client_notes: z.string().max(20000).optional(),
});

const rebookSchema = z.object({
  service_type: z.string().max(300).optional(),
  visit_history: z.array(z.object({ startAt: z.string().optional() })).max(100).optional(),
});

export const ghostNotesAiController = {
  async followUpQuestions(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = followUpSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    const { questions, source } = await ghostNotesAiService.followUpQuestions(parsed.data);
    res.json({ data: { questions, source } });
  },

  async careInstructions(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = careSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    const { careInstructions, source } = await ghostNotesAiService.careInstructions(parsed.data);
    res.json({ data: { careInstructions, source } });
  },

  async rebookInterval(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = rebookSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    const data = await ghostNotesAiService.rebookInterval(parsed.data);
    res.json({ data });
  },
};
