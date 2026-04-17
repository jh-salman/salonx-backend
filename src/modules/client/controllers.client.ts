import type { Request, Response } from "express";
import { z } from "zod";
import { clientService } from "./services.client.js";
import { HttpError } from "../../middleware/http-error.js";

const optionalStr = z.union([z.string(), z.null()]).optional();

const listQuerySchema = z.object({
  q: z.string().optional(),
  take: z.coerce.number().int().min(1).max(500).optional(),
});

const sessionHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  take: z.coerce.number().int().min(1).max(50).optional(),
});

const clientIdParamSchema = z.object({
  clientId: z.string().cuid(),
});

const createBodySchema = z.object({
  fullName: z.string().min(1).max(200).trim(),
  phone: optionalStr,
  photoUrl: optionalStr,
  notes: z.string().max(20000).nullable().optional(),
});

const patchBodySchema = z.object({
  fullName: z.string().min(1).max(200).trim().optional(),
  phone: optionalStr,
  photoUrl: optionalStr,
  notes: z.string().max(20000).nullable().optional(),
});

export const clientController = {
  async list(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const rows = await clientService.listForSalon(salonId, parsed.data);
    res.json({ data: rows });
  },

  async get(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = clientIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const row = await clientService.getById(salonId, parsed.data.clientId);
    res.json({ data: row });
  },

  /** `GET /clients/:clientId/history` — Ghost Notes prior visits (paginated). */
  async sessionHistory(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const paramsParsed = clientIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }
    const queryParsed = sessionHistoryQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", queryParsed.error.message);
    }

    const data = await clientService.listSessionHistory(salonId, paramsParsed.data.clientId, queryParsed.data);
    res.json({ data });
  },

  async create(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = createBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const row = await clientService.create(salonId, {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      photoUrl: parsed.data.photoUrl,
      notes: parsed.data.notes,
    });
    res.status(201).json({ data: row });
  },

  async patch(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const paramsParsed = clientIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }

    const bodyParsed = patchBodySchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);
    }

    const row = await clientService.update(salonId, paramsParsed.data.clientId, bodyParsed.data);
    res.json({ data: row });
  },

  async remove(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = clientIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    await clientService.delete(salonId, parsed.data.clientId);
    res.status(204).send();
  },
};
