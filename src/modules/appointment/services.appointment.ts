import {
  AppointmentStatus,
  CheckoutStatus,
  Prisma,
  type CheckoutLineKind,
  type PaymentCategory,
  type PaymentLineSource,
} from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";

export type ListAppointmentsQuery = {
  from?: Date;
  to?: Date;
  take?: number;
};

const appointmentListInclude = {
  client: { select: { id: true, fullName: true, phone: true } },
  services: { orderBy: { orderIndex: "asc" as const }, take: 1 },
} satisfies Prisma.AppointmentInclude;

/** Full graph for GET / create / patch response — matches `Appointment` relations in schema. */
export const appointmentFullInclude = {
  client: { select: { id: true, fullName: true, phone: true } },
  consultation: true,
  services: { orderBy: { orderIndex: "asc" as const } },
  productsUsed: true,
  productRecommendations: true,
  enhancement: true,
  nextVisitPlan: true,
  checkout: {
    include: {
      lineItems: { orderBy: { orderIndex: "asc" as const } },
    },
  },
  paymentLogs: { orderBy: { recordedAt: "desc" as const }, take: 500 },
} satisfies Prisma.AppointmentInclude;

export type AppointmentFull = Prisma.AppointmentGetPayload<{ include: typeof appointmentFullInclude }>;

async function assertClientInSalon(salonId: string, clientId: string) {
  const c = await prisma.client.findFirst({
    where: { id: clientId, salonId },
    select: { id: true },
  });
  if (!c) {
    throw new HttpError(400, "INVALID_CLIENT", "Client not found in this salon");
  }
}

async function assertPrimaryStylistInSalon(salonId: string, userId: string) {
  const m = await prisma.salonMembership.findUnique({
    where: { salonId_userId: { salonId, userId } },
  });
  if (!m) {
    throw new HttpError(400, "INVALID_STYLIST", "Primary stylist is not a member of this salon");
  }
}

async function assertServiceInSalon(salonId: string, serviceId: string) {
  const s = await prisma.service.findFirst({
    where: { id: serviceId, salonId },
    select: { id: true },
  });
  if (!s) {
    throw new HttpError(400, "INVALID_SERVICE", "Service not found in this salon");
  }
}

async function assertProductInSalon(salonId: string, productId: string) {
  const p = await prisma.product.findFirst({
    where: { id: productId, salonId },
    select: { id: true },
  });
  if (!p) {
    throw new HttpError(400, "INVALID_PRODUCT", "Product not found in this salon");
  }
}

async function assertPayoutPeriodInSalon(salonId: string, payoutPeriodId: string) {
  const row = await prisma.payoutPeriod.findFirst({
    where: { id: payoutPeriodId, salonId },
    select: { id: true },
  });
  if (!row) {
    throw new HttpError(400, "INVALID_PAYOUT_PERIOD", "Payout period not in this salon");
  }
}

export type ConsultationCreateInput = {
  techniqueNotes?: string[];
  personalNotes?: string;
  durationMin?: number | null;
};

export type AppointmentServiceLineInput = {
  serviceId?: string | null;
  nameSnapshot: string;
  priceCentsSnapshot?: number | null;
  completed?: boolean;
  orderIndex?: number;
};

export type ProductUsedLineInput = {
  productId?: string | null;
  brandSnapshot: string;
  nameSnapshot: string;
  priceCentsSnapshot?: number | null;
};

export type ProductRecLineInput = {
  productId?: string | null;
  brandSnapshot?: string | null;
  nameSnapshot: string;
  priceCentsSnapshot?: number | null;
  reason?: string | null;
};

export type EnhancementCreateInput = {
  title: string;
  suggestion: string;
  serviceNameSnapshot?: string | null;
  priceCents?: number | null;
  accepted?: boolean | null;
};

export type NextVisitPlanCreateInput = {
  suggestedDate?: Date | null;
  suggestedAfterWeeks?: number | null;
  suggestedServiceNameSnapshot?: string | null;
  note?: string | null;
};

export type CheckoutLineInput = {
  kind: CheckoutLineKind;
  serviceId?: string | null;
  productId?: string | null;
  nameSnapshot: string;
  quantity?: number;
  unitAmountCents: number;
  lineTotalCents: number;
  assignedStylistId?: string | null;
  orderIndex?: number;
};

export type CheckoutNestedInput = {
  subtotalCents?: number;
  taxCents?: number;
  totalCents?: number;
  status?: CheckoutStatus;
  stripePaymentIntentId?: string | null;
  stripeChargeId?: string | null;
  lineItems: CheckoutLineInput[];
};

export type PaymentLogAppendInput = {
  category: PaymentCategory;
  amountCents: number;
  isTip?: boolean;
  currency?: string;
  stylistId?: string | null;
  commissionBpsApplied?: number | null;
  commissionAmountCents?: number | null;
  payoutPeriodId?: string | null;
  source: PaymentLineSource;
  externalRef?: string | null;
  checkoutId?: string | null;
  checkoutLineItemId?: string | null;
};

export type CreateAppointmentInput = {
  clientId: string;
  startAt: Date;
  endAt: Date;
  status?: AppointmentStatus;
  seriesId?: string | null;
  color?: string | null;
  isParked?: boolean;
  bookingNotes?: string | null;
  primaryStylistId?: string | null;
  consultation?: ConsultationCreateInput;
  services?: AppointmentServiceLineInput[];
  productsUsed?: ProductUsedLineInput[];
  productRecommendations?: ProductRecLineInput[];
  enhancement?: EnhancementCreateInput;
  nextVisitPlan?: NextVisitPlanCreateInput;
  checkout?: CheckoutNestedInput;
  /** Created after appointment (same transaction); `checkoutLineItemId` may reference existing line items only if checkout already exists — prefer create without line refs, then PATCH. */
  paymentLogs?: PaymentLogAppendInput[];
};

export type PatchAppointmentScalars = {
  clientId?: string;
  startAt?: Date;
  endAt?: Date;
  status?: AppointmentStatus;
  seriesId?: string | null;
  color?: string | null;
  isParked?: boolean;
  bookingNotes?: string | null;
  primaryStylistId?: string | null;
};

export type PatchAppointmentNested = {
  consultation?: ConsultationCreateInput;
  services?: AppointmentServiceLineInput[];
  productsUsed?: ProductUsedLineInput[];
  productRecommendations?: ProductRecLineInput[];
  enhancement?: EnhancementCreateInput;
  nextVisitPlan?: NextVisitPlanCreateInput;
  checkout?: CheckoutNestedInput;
  /** Appends ledger rows (does not replace existing logs). */
  paymentLogs?: PaymentLogAppendInput[];
};

async function validateAppointmentServiceLines(salonId: string, lines?: AppointmentServiceLineInput[]) {
  if (!lines?.length) return;
  for (const line of lines) {
    if (line.serviceId) await assertServiceInSalon(salonId, line.serviceId);
  }
}

async function validateProductLines(
  salonId: string,
  used?: ProductUsedLineInput[],
  recs?: ProductRecLineInput[],
) {
  if (used?.length) {
    for (const line of used) {
      if (line.productId) await assertProductInSalon(salonId, line.productId);
    }
  }
  if (recs?.length) {
    for (const line of recs) {
      if (line.productId) await assertProductInSalon(salonId, line.productId);
    }
  }
}

async function validateCheckoutNested(salonId: string, checkout: CheckoutNestedInput) {
  for (const line of checkout.lineItems) {
    if (line.serviceId) await assertServiceInSalon(salonId, line.serviceId);
    if (line.productId) await assertProductInSalon(salonId, line.productId);
    if (line.assignedStylistId) await assertPrimaryStylistInSalon(salonId, line.assignedStylistId);
  }
}

async function validatePaymentLogsAppend(salonId: string, logs?: PaymentLogAppendInput[]) {
  if (!logs?.length) return;
  for (const pl of logs) {
    if (pl.stylistId) await assertPrimaryStylistInSalon(salonId, pl.stylistId);
    if (pl.payoutPeriodId) await assertPayoutPeriodInSalon(salonId, pl.payoutPeriodId);
  }
}

async function validateNestedCreate(salonId: string, data: CreateAppointmentInput) {
  await validateAppointmentServiceLines(salonId, data.services);
  await validateProductLines(salonId, data.productsUsed, data.productRecommendations);
  if (data.checkout) await validateCheckoutNested(salonId, data.checkout);
  await validatePaymentLogsAppend(salonId, data.paymentLogs);
}

function mapCheckoutLineCreates(lines: CheckoutLineInput[], orderFallback = 0) {
  return lines.map((line, idx) => ({
    kind: line.kind,
    serviceId: line.serviceId ?? undefined,
    productId: line.productId ?? undefined,
    nameSnapshot: line.nameSnapshot,
    quantity: line.quantity ?? 1,
    unitAmountCents: line.unitAmountCents,
    lineTotalCents: line.lineTotalCents,
    assignedStylistId: line.assignedStylistId ?? undefined,
    orderIndex: line.orderIndex ?? idx + orderFallback,
  }));
}

export const appointmentService = {
  async listForSalon(salonId: string, query: ListAppointmentsQuery) {
    const where: Prisma.AppointmentWhereInput = { salonId };

    if (query.from || query.to) {
      where.startAt = {};
      if (query.from) where.startAt.gte = query.from;
      if (query.to) where.startAt.lte = query.to;
    }

    return prisma.appointment.findMany({
      where,
      orderBy: { startAt: "asc" },
      take: query.take ?? 200,
      include: appointmentListInclude,
    });
  },

  async getById(salonId: string, appointmentId: string) {
    const row = await prisma.appointment.findFirst({
      where: { id: appointmentId, salonId },
      include: appointmentFullInclude,
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }
    return row;
  },

  async create(salonId: string, data: CreateAppointmentInput): Promise<AppointmentFull> {
    if (data.endAt <= data.startAt) {
      throw new HttpError(400, "VALIDATION_ERROR", "endAt must be after startAt");
    }

    await assertClientInSalon(salonId, data.clientId);
    if (data.primaryStylistId) {
      await assertPrimaryStylistInSalon(salonId, data.primaryStylistId);
    }
    await validateNestedCreate(salonId, data);

    const consultationCreate = data.consultation
      ? {
          create: {
            techniqueNotes: data.consultation.techniqueNotes ?? [],
            personalNotes: data.consultation.personalNotes ?? "",
            durationMin: data.consultation.durationMin ?? undefined,
          },
        }
      : undefined;

    const servicesCreate =
      data.services && data.services.length > 0
        ? {
            create: data.services.map((line, idx) => ({
              serviceId: line.serviceId ?? undefined,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? undefined,
              completed: line.completed ?? false,
              orderIndex: line.orderIndex ?? idx,
            })),
          }
        : undefined;

    const productsUsedCreate =
      data.productsUsed && data.productsUsed.length > 0
        ? {
            create: data.productsUsed.map((line) => ({
              productId: line.productId ?? undefined,
              brandSnapshot: line.brandSnapshot,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? undefined,
            })),
          }
        : undefined;

    const productRecommendationsCreate =
      data.productRecommendations && data.productRecommendations.length > 0
        ? {
            create: data.productRecommendations.map((line) => ({
              productId: line.productId ?? undefined,
              brandSnapshot: line.brandSnapshot ?? undefined,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? undefined,
              reason: line.reason ?? undefined,
            })),
          }
        : undefined;

    const enhancementCreate = data.enhancement
      ? {
          create: {
            title: data.enhancement.title,
            suggestion: data.enhancement.suggestion,
            serviceNameSnapshot: data.enhancement.serviceNameSnapshot ?? undefined,
            priceCents: data.enhancement.priceCents ?? undefined,
            accepted: data.enhancement.accepted ?? undefined,
          },
        }
      : undefined;

    const nextVisitCreate = data.nextVisitPlan
      ? {
          create: {
            suggestedDate: data.nextVisitPlan.suggestedDate ?? undefined,
            suggestedAfterWeeks: data.nextVisitPlan.suggestedAfterWeeks ?? undefined,
            suggestedServiceNameSnapshot: data.nextVisitPlan.suggestedServiceNameSnapshot ?? undefined,
            note: data.nextVisitPlan.note ?? undefined,
          },
        }
      : undefined;

    const checkoutCreate =
      data.checkout !== undefined
        ? {
            create: {
              subtotalCents: data.checkout.subtotalCents ?? 0,
              taxCents: data.checkout.taxCents ?? 0,
              totalCents: data.checkout.totalCents ?? 0,
              status: data.checkout.status ?? CheckoutStatus.PENDING,
              stripePaymentIntentId: data.checkout.stripePaymentIntentId ?? undefined,
              stripeChargeId: data.checkout.stripeChargeId ?? undefined,
              lineItems:
                data.checkout.lineItems.length > 0
                  ? { create: mapCheckoutLineCreates(data.checkout.lineItems) }
                  : undefined,
            },
          }
        : undefined;

    const paymentLogsCreate =
      data.paymentLogs && data.paymentLogs.length > 0
        ? {
            create: data.paymentLogs.map((pl) => ({
              salonId,
              category: pl.category,
              amountCents: pl.amountCents,
              isTip: pl.isTip ?? false,
              currency: pl.currency ?? "usd",
              stylistId: pl.stylistId ?? undefined,
              commissionBpsApplied: pl.commissionBpsApplied ?? undefined,
              commissionAmountCents: pl.commissionAmountCents ?? undefined,
              payoutPeriodId: pl.payoutPeriodId ?? undefined,
              source: pl.source,
              externalRef: pl.externalRef ?? undefined,
              checkoutId: pl.checkoutId ?? undefined,
              checkoutLineItemId: pl.checkoutLineItemId ?? undefined,
            })),
          }
        : undefined;

    return prisma.appointment.create({
      data: {
        salonId,
        clientId: data.clientId,
        startAt: data.startAt,
        endAt: data.endAt,
        status: data.status ?? AppointmentStatus.BOOKED,
        seriesId: data.seriesId ?? undefined,
        color: data.color ?? undefined,
        isParked: data.isParked ?? false,
        bookingNotes: data.bookingNotes ?? undefined,
        primaryStylistId: data.primaryStylistId ?? undefined,
        consultation: consultationCreate,
        services: servicesCreate,
        productsUsed: productsUsedCreate,
        productRecommendations: productRecommendationsCreate,
        enhancement: enhancementCreate,
        nextVisitPlan: nextVisitCreate,
        checkout: checkoutCreate,
        paymentLogs: paymentLogsCreate,
      },
      include: appointmentFullInclude,
    });
  },

  async update(salonId: string, appointmentId: string, data: PatchAppointmentScalars & PatchAppointmentNested) {
    const existing = await prisma.appointment.findFirst({
      where: { id: appointmentId, salonId },
    });
    if (!existing) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }

    const startAt = data.startAt ?? existing.startAt;
    const endAt = data.endAt ?? existing.endAt;
    if (endAt <= startAt) {
      throw new HttpError(400, "VALIDATION_ERROR", "endAt must be after startAt");
    }

    if (data.clientId !== undefined) {
      await assertClientInSalon(salonId, data.clientId);
    }
    if (data.primaryStylistId !== undefined && data.primaryStylistId !== null) {
      await assertPrimaryStylistInSalon(salonId, data.primaryStylistId);
    }

    await validateAppointmentServiceLines(salonId, data.services);
    await validateProductLines(salonId, data.productsUsed, data.productRecommendations);
    if (data.checkout) await validateCheckoutNested(salonId, data.checkout);
    await validatePaymentLogsAppend(salonId, data.paymentLogs);

    const updateData: Prisma.AppointmentUpdateInput = {};

    if (data.clientId !== undefined) updateData.client = { connect: { id: data.clientId } };
    if (data.startAt !== undefined) updateData.startAt = data.startAt;
    if (data.endAt !== undefined) updateData.endAt = data.endAt;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.seriesId !== undefined) updateData.seriesId = data.seriesId;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.isParked !== undefined) updateData.isParked = data.isParked;
    if (data.bookingNotes !== undefined) updateData.bookingNotes = data.bookingNotes;
    if (data.primaryStylistId !== undefined) {
      updateData.primaryStylist = data.primaryStylistId
        ? { connect: { id: data.primaryStylistId } }
        : { disconnect: true };
    }

    await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        await tx.appointment.update({
          where: { id: appointmentId },
          data: updateData,
        });
      }

      if (data.consultation !== undefined) {
        const prev = await tx.appointmentConsultation.findUnique({ where: { appointmentId } });
        const techniqueNotes = data.consultation.techniqueNotes ?? prev?.techniqueNotes ?? [];
        const personalNotes =
          data.consultation.personalNotes !== undefined
            ? data.consultation.personalNotes
            : (prev?.personalNotes ?? "");
        const durationMin =
          data.consultation.durationMin !== undefined ? data.consultation.durationMin : prev?.durationMin;
        await tx.appointmentConsultation.upsert({
          where: { appointmentId },
          create: {
            appointmentId,
            techniqueNotes,
            personalNotes,
            durationMin: durationMin ?? undefined,
          },
          update: { techniqueNotes, personalNotes, durationMin: durationMin ?? undefined },
        });
      }

      if (data.services !== undefined) {
        await tx.appointmentService.deleteMany({ where: { appointmentId } });
        if (data.services.length > 0) {
          await tx.appointmentService.createMany({
            data: data.services.map((line, idx) => ({
              appointmentId,
              serviceId: line.serviceId ?? null,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? null,
              completed: line.completed ?? false,
              orderIndex: line.orderIndex ?? idx,
            })),
          });
        }
      }

      if (data.productsUsed !== undefined) {
        await tx.appointmentProductUsed.deleteMany({ where: { appointmentId } });
        if (data.productsUsed.length > 0) {
          await tx.appointmentProductUsed.createMany({
            data: data.productsUsed.map((line) => ({
              appointmentId,
              productId: line.productId ?? null,
              brandSnapshot: line.brandSnapshot,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? null,
            })),
          });
        }
      }

      if (data.productRecommendations !== undefined) {
        await tx.appointmentProductRecommendation.deleteMany({ where: { appointmentId } });
        if (data.productRecommendations.length > 0) {
          await tx.appointmentProductRecommendation.createMany({
            data: data.productRecommendations.map((line) => ({
              appointmentId,
              productId: line.productId ?? null,
              brandSnapshot: line.brandSnapshot ?? null,
              nameSnapshot: line.nameSnapshot,
              priceCentsSnapshot: line.priceCentsSnapshot ?? null,
              reason: line.reason ?? null,
            })),
          });
        }
      }

      if (data.enhancement !== undefined) {
        await tx.appointmentEnhancement.upsert({
          where: { appointmentId },
          create: {
            appointmentId,
            title: data.enhancement.title,
            suggestion: data.enhancement.suggestion,
            serviceNameSnapshot: data.enhancement.serviceNameSnapshot ?? undefined,
            priceCents: data.enhancement.priceCents ?? undefined,
            accepted: data.enhancement.accepted ?? undefined,
          },
          update: {
            title: data.enhancement.title,
            suggestion: data.enhancement.suggestion,
            serviceNameSnapshot: data.enhancement.serviceNameSnapshot ?? undefined,
            priceCents: data.enhancement.priceCents ?? undefined,
            accepted: data.enhancement.accepted ?? undefined,
          },
        });
      }

      if (data.nextVisitPlan !== undefined) {
        await tx.appointmentNextVisitPlan.upsert({
          where: { appointmentId },
          create: {
            appointmentId,
            suggestedDate: data.nextVisitPlan.suggestedDate ?? undefined,
            suggestedAfterWeeks: data.nextVisitPlan.suggestedAfterWeeks ?? undefined,
            suggestedServiceNameSnapshot: data.nextVisitPlan.suggestedServiceNameSnapshot ?? undefined,
            note: data.nextVisitPlan.note ?? undefined,
          },
          update: {
            suggestedDate: data.nextVisitPlan.suggestedDate ?? undefined,
            suggestedAfterWeeks: data.nextVisitPlan.suggestedAfterWeeks ?? undefined,
            suggestedServiceNameSnapshot: data.nextVisitPlan.suggestedServiceNameSnapshot ?? undefined,
            note: data.nextVisitPlan.note ?? undefined,
          },
        });
      }

      if (data.checkout !== undefined) {
        const ch = data.checkout;
        const base = {
          subtotalCents: ch.subtotalCents ?? 0,
          taxCents: ch.taxCents ?? 0,
          totalCents: ch.totalCents ?? 0,
          status: ch.status ?? CheckoutStatus.PENDING,
          stripePaymentIntentId: ch.stripePaymentIntentId ?? undefined,
          stripeChargeId: ch.stripeChargeId ?? undefined,
        };

        let checkoutRow = await tx.checkout.findUnique({ where: { appointmentId } });

        if (!checkoutRow) {
          checkoutRow = await tx.checkout.create({
            data: {
              appointmentId,
              ...base,
              lineItems:
                ch.lineItems.length > 0
                  ? { create: mapCheckoutLineCreates(ch.lineItems) }
                  : undefined,
            },
          });
        } else {
          await tx.checkoutLineItem.deleteMany({ where: { checkoutId: checkoutRow.id } });
          await tx.checkout.update({
            where: { id: checkoutRow.id },
            data: {
              ...base,
              lineItems:
                ch.lineItems.length > 0
                  ? { create: mapCheckoutLineCreates(ch.lineItems) }
                  : undefined,
            },
          });
        }
      }

      if (data.paymentLogs !== undefined && data.paymentLogs.length > 0) {
        await tx.paymentLog.createMany({
          data: data.paymentLogs.map((pl) => ({
            salonId,
            appointmentId,
            category: pl.category,
            amountCents: pl.amountCents,
            isTip: pl.isTip ?? false,
            currency: pl.currency ?? "usd",
            stylistId: pl.stylistId ?? undefined,
            commissionBpsApplied: pl.commissionBpsApplied ?? undefined,
            commissionAmountCents: pl.commissionAmountCents ?? undefined,
            payoutPeriodId: pl.payoutPeriodId ?? undefined,
            source: pl.source,
            externalRef: pl.externalRef ?? undefined,
            checkoutId: pl.checkoutId ?? undefined,
            checkoutLineItemId: pl.checkoutLineItemId ?? undefined,
          })),
        });
      }
    });

    return prisma.appointment.findFirstOrThrow({
      where: { id: appointmentId, salonId },
      include: appointmentFullInclude,
    });
  },

  async delete(salonId: string, appointmentId: string) {
    const result = await prisma.appointment.deleteMany({
      where: { id: appointmentId, salonId },
    });
    if (result.count === 0) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }
  },
};
