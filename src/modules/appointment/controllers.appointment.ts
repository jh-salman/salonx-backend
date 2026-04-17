import type { Request, Response } from "express";
import {
  AppointmentStatus,
  CheckoutLineKind,
  CheckoutStatus,
  PaymentCategory,
  PaymentLineSource,
} from "@prisma/client";
import { z } from "zod";
import { appointmentService } from "./services.appointment.js";
import { appointmentFlowService } from "./services.appointment-flow.js";
import { HttpError } from "../../middleware/http-error.js";

const listQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  take: z.coerce.number().int().min(1).max(500).optional(),
});

const appointmentIdParamSchema = z.object({
  appointmentId: z.string().cuid(),
});

const optionalStr = z.union([z.string(), z.null()]).optional();
const optionalUrl = z.union([z.string().url().max(2000), z.null()]).optional();

const consultationCreateSchema = z
  .object({
    techniqueNotes: z.array(z.string().max(2000)).max(200).optional(),
    personalNotes: z.string().max(20000).optional(),
    durationMin: z.number().int().positive().nullable().optional(),
  })
  .optional();

const appointmentServiceLineSchema = z.object({
  serviceId: z.string().cuid().nullable().optional(),
  nameSnapshot: z.string().min(1).max(500),
  priceCentsSnapshot: z.number().int().nonnegative().nullable().optional(),
  completed: z.boolean().optional(),
  orderIndex: z.number().int().min(0).optional(),
});

const productUsedLineSchema = z.object({
  productId: z.string().cuid().nullable().optional(),
  brandSnapshot: z.string().min(1).max(200),
  nameSnapshot: z.string().min(1).max(300),
  priceCentsSnapshot: z.number().int().nonnegative().nullable().optional(),
});

const productRecLineSchema = z.object({
  productId: z.string().cuid().nullable().optional(),
  brandSnapshot: z.string().max(200).nullable().optional(),
  nameSnapshot: z.string().min(1).max(300),
  priceCentsSnapshot: z.number().int().nonnegative().nullable().optional(),
  reason: z.string().max(2000).nullable().optional(),
});

const enhancementCreateSchema = z
  .object({
    title: z.string().min(1).max(300),
    suggestion: z.string().min(1).max(8000),
    serviceNameSnapshot: z.string().max(300).nullable().optional(),
    priceCents: z.number().int().nonnegative().nullable().optional(),
    accepted: z.boolean().nullable().optional(),
  })
  .optional();

const nextVisitPlanCreateSchema = z
  .object({
    suggestedDate: z.coerce.date().nullable().optional(),
    suggestedAfterWeeks: z.number().int().min(0).max(520).nullable().optional(),
    suggestedServiceNameSnapshot: z.string().max(300).nullable().optional(),
    note: z.string().max(5000).nullable().optional(),
  })
  .optional();

const checkoutLineItemSchema = z.object({
  kind: z.nativeEnum(CheckoutLineKind),
  serviceId: z.string().cuid().nullable().optional(),
  productId: z.string().cuid().nullable().optional(),
  nameSnapshot: z.string().min(1).max(500),
  quantity: z.number().int().positive().optional(),
  unitAmountCents: z.number().int(),
  lineTotalCents: z.number().int(),
  assignedStylistId: z.string().cuid().nullable().optional(),
  orderIndex: z.number().int().min(0).optional(),
});

const checkoutNestedSchema = z.object({
  subtotalCents: z.number().int().nonnegative().optional(),
  taxCents: z.number().int().nonnegative().optional(),
  totalCents: z.number().int().nonnegative().optional(),
  status: z.nativeEnum(CheckoutStatus).optional(),
  stripePaymentIntentId: z.string().max(255).nullable().optional(),
  stripeChargeId: z.string().max(255).nullable().optional(),
  lineItems: z.array(checkoutLineItemSchema).max(100),
});

const paymentLogAppendSchema = z.object({
  category: z.nativeEnum(PaymentCategory),
  amountCents: z.number().int(),
  isTip: z.boolean().optional(),
  currency: z.string().min(3).max(16).optional(),
  stylistId: z.string().cuid().nullable().optional(),
  commissionBpsApplied: z.number().int().min(0).max(100_000).nullable().optional(),
  commissionAmountCents: z.number().int().nullable().optional(),
  payoutPeriodId: z.string().cuid().nullable().optional(),
  source: z.nativeEnum(PaymentLineSource),
  externalRef: z.string().max(500).nullable().optional(),
  checkoutId: z.string().cuid().nullable().optional(),
  checkoutLineItemId: z.string().cuid().nullable().optional(),
});

const createBodySchema = z.object({
  clientId: z.string().cuid(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  seriesId: optionalStr,
  color: optionalStr,
  isParked: z.boolean().optional(),
  bookingNotes: z.string().max(20000).nullable().optional(),
  primaryStylistId: z.string().cuid().nullable().optional(),

  consultation: consultationCreateSchema,
  services: z.array(appointmentServiceLineSchema).max(50).optional(),
  productsUsed: z.array(productUsedLineSchema).max(50).optional(),
  productRecommendations: z.array(productRecLineSchema).max(50).optional(),
  enhancement: enhancementCreateSchema,
  nextVisitPlan: nextVisitPlanCreateSchema,
  checkout: checkoutNestedSchema.optional(),
  paymentLogs: z.array(paymentLogAppendSchema).max(100).optional(),
});

/** Shared with Ghost Notes `PATCH /sessions/:sessionId` (same payload as appointment patch). */
export const appointmentPatchBodySchema = z.object({
  clientId: z.string().cuid().optional(),
  startAt: z.coerce.date().optional(),
  endAt: z.coerce.date().optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  seriesId: optionalStr,
  color: optionalStr,
  isParked: z.boolean().optional(),
  bookingNotes: z.string().max(20000).nullable().optional(),
  primaryStylistId: z.string().cuid().nullable().optional(),

  consultation: consultationCreateSchema,
  services: z.array(appointmentServiceLineSchema).max(50).optional(),
  productsUsed: z.array(productUsedLineSchema).max(50).optional(),
  productRecommendations: z.array(productRecLineSchema).max(50).optional(),
  enhancement: enhancementCreateSchema,
  nextVisitPlan: nextVisitPlanCreateSchema,
  checkout: checkoutNestedSchema.optional(),
  paymentLogs: z.array(paymentLogAppendSchema).max(100).optional(),
});

const patchBodySchema = appointmentPatchBodySchema;

const upsertMediaBodySchema = z.object({
  beforeUrl: optionalUrl,
  afterUrl: optionalUrl,
});

const bookNextBodySchema = z.object({
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
});

const careRatingBodySchema = z.object({
  rating: z.number().int().min(1).max(5),
});

export const appointmentController = {
  async list(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const { from, to, take } = parsed.data;
    const rows = await appointmentService.listForSalon(salonId, {
      from,
      to,
      take,
    });

    res.json({ data: rows });
  },

  async get(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    const row = await appointmentService.getById(salonId, parsed.data.appointmentId);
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

    const d = parsed.data;
    const row = await appointmentService.create(salonId, {
      clientId: d.clientId,
      startAt: d.startAt,
      endAt: d.endAt,
      status: d.status,
      seriesId: d.seriesId,
      color: d.color,
      isParked: d.isParked,
      bookingNotes: d.bookingNotes,
      primaryStylistId: d.primaryStylistId,
      consultation: d.consultation,
      services: d.services,
      productsUsed: d.productsUsed,
      productRecommendations: d.productRecommendations,
      enhancement: d.enhancement,
      nextVisitPlan: d.nextVisitPlan,
      checkout: d.checkout,
      paymentLogs: d.paymentLogs,
    });
    res.status(201).json({ data: row });
  },

  async patch(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const paramsParsed = appointmentIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    }

    const bodyParsed = patchBodySchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);
    }

    const row = await appointmentService.update(salonId, paramsParsed.data.appointmentId, bodyParsed.data);
    res.json({ data: row });
  },

  async remove(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) {
      throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
    }

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);
    }

    await appointmentService.delete(salonId, parsed.data.appointmentId);
    res.status(204).send();
  },

  /** Flow screen 2: Appointment detail (aggregated view) */
  async getFlow(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);

    const data = await appointmentFlowService.getFlow(salonId, parsed.data.appointmentId);
    res.json({ data });
  },

  /** Flow screens 3 & 6: store before/after URLs */
  async upsertMedia(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const paramsParsed = appointmentIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    const bodyParsed = upsertMediaBodySchema.safeParse(req.body);
    if (!bodyParsed.success) throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);

    const row = await appointmentFlowService.upsertMedia(salonId, paramsParsed.data.appointmentId, bodyParsed.data);
    res.json({ data: row });
  },

  /** Flow screen 5: book next appointment */
  async bookNext(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const paramsParsed = appointmentIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    const bodyParsed = bookNextBodySchema.safeParse(req.body);
    if (!bodyParsed.success) throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);

    const result = await appointmentFlowService.bookNextAppointment(salonId, paramsParsed.data.appointmentId, bodyParsed.data);
    res.status(201).json({ data: result });
  },

  /** Flow screen 7: rating gate */
  async submitCareRating(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const paramsParsed = appointmentIdParamSchema.safeParse(req.params);
    if (!paramsParsed.success) throw new HttpError(400, "VALIDATION_ERROR", paramsParsed.error.message);
    const bodyParsed = careRatingBodySchema.safeParse(req.body);
    if (!bodyParsed.success) throw new HttpError(400, "VALIDATION_ERROR", bodyParsed.error.message);

    const row = await appointmentFlowService.submitCareRating(salonId, paramsParsed.data.appointmentId, bodyParsed.data.rating);
    res.json({ data: row });
  },

  /** Flow screen 8: build the post payload (caption/tags/ref link) */
  async buildRampPost(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);

    const payload = await appointmentFlowService.buildRampPost(salonId, parsed.data.appointmentId);
    res.json({ data: payload });
  },

  async markRampPostCopied(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);

    const row = await appointmentFlowService.markRampPostCopied(salonId, parsed.data.appointmentId);
    res.json({ data: row });
  },

  /** Flow screen 9: run demo again (clear flow state) */
  async resetFlowDemo(req: Request, res: Response) {
    const salonId = req.salonId;
    if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");

    const parsed = appointmentIdParamSchema.safeParse(req.params);
    if (!parsed.success) throw new HttpError(400, "VALIDATION_ERROR", parsed.error.message);

    await appointmentFlowService.resetFlowDemo(salonId, parsed.data.appointmentId);
    res.status(204).send();
  },
};
