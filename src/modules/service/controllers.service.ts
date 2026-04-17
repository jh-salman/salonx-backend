import type { Request, Response } from "express";
import { z } from "zod";
import { serviceService } from "./services.service.js";
import { HttpError } from "../../middleware/http-error.js";

const priceTypeSchema = z.enum(["FIXED", "STARTS_FROM", "VARIES"]);

const createBodySchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  priceCents: z.number().int().nonnegative().optional().nullable(),
  priceType: priceTypeSchema.optional(),
  calendarColor: z.string().max(50).optional().nullable(),
  requireDeposit: z.boolean().optional(),
  depositCents: z.number().int().nonnegative().optional().nullable(),
  assignedUserId: z.string().cuid().optional().nullable(),
});

const updateBodySchema = createBodySchema.partial();

const serviceIdParamSchema = z.object({
  serviceId: z.string().cuid(),
});

const salonSlugParamSchema = z.object({
  salonSlug: z.string().min(1).max(128).trim(),
});

const publicServiceParamsSchema = z.object({
  salonSlug: z.string().min(1).max(128).trim(),
  serviceId: z.string().cuid(),
});

export const serviceController = {
  async list(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const rows = await serviceService.listForSalon(salonId);
    res.json({ data: rows });
  },

  async get(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = serviceIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const row = await serviceService.getById(salonId, parsed.data.serviceId);
    res.json({ data: row });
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

    const row = await serviceService.create(salonId, parsed.data);
    res.status(201).json({ data: row });
  },

  async update(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const paramsParsed = serviceIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }

    const bodyParsed = updateBodySchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);
    }

    const row = await serviceService.update(salonId, paramsParsed.data.serviceId, bodyParsed.data);
    res.json({ data: row });
  },

  async remove(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = serviceIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    await serviceService.delete(salonId, parsed.data.serviceId);
    res.status(204).send();
  },

  /** Salon website / marketing — no auth (`Salon.slug`). */
  async listPublicBySalonSlug(req: Request, res: Response) {
    const parsed = salonSlugParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const { salon, services } = await serviceService.listPublicBySalonSlug(parsed.data.salonSlug);
    res.json({
      data: services,
      salon: { id: salon.id, name: salon.name, slug: salon.slug },
    });
  },

  async getPublicBySalonSlugAndServiceId(req: Request, res: Response) {
    const parsed = publicServiceParamsSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const { salon, service } = await serviceService.getPublicBySalonSlugAndServiceId(
      parsed.data.salonSlug,
      parsed.data.serviceId,
    );
    res.json({
      data: service,
      salon: { id: salon.id, name: salon.name, slug: salon.slug },
    });
  },
};
