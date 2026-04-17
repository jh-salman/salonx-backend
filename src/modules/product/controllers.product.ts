import type { Request, Response } from "express";
import { z } from "zod";
import { productService } from "./services.product.js";
import { HttpError } from "../../middleware/http-error.js";

const productIdParamSchema = z.object({
  productId: z.string().cuid(),
});

const createBodySchema = z.object({
  brand: z.string().min(1).max(200).trim(),
  name: z.string().min(1).max(300).trim(),
  priceCents: z.number().int().nonnegative().nullable().optional(),
  imageUrl: z.string().max(2000).nullable().optional(),
});

const updateBodySchema = createBodySchema.partial();

export const productController = {
  async list(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const rows = await productService.listForSalon(salonId);
    res.json({ data: rows });
  },

  async get(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = productIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    const row = await productService.getById(salonId, parsed.data.productId);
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
    const row = await productService.create(salonId, parsed.data);
    res.status(201).json({ data: row });
  },

  async patch(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const paramsParsed = productIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }
    const bodyParsed = updateBodySchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);
    }
    const row = await productService.update(salonId, paramsParsed.data.productId, bodyParsed.data);
    res.json({ data: row });
  },

  async remove(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }
    const parsed = productIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }
    await productService.delete(salonId, parsed.data.productId);
    res.status(204).send();
  },
};
