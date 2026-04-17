import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";
import { appointmentFullInclude } from "./services.appointment.js";

function assertInSalon(salonId: string) {
  if (!salonId) throw new HttpError(500, "INTERNAL", "salonId missing after middleware");
}

async function getAppointmentOrThrow(salonId: string, appointmentId: string) {
  assertInSalon(salonId);
  const row = await prisma.appointment.findFirst({
    where: { id: appointmentId, salonId },
    include: {
      ...appointmentFullInclude,
      media: true,
      careCardFeedback: true,
      rampPost: true,
      nextVisitPlan: true,
    },
  });
  if (!row) throw new HttpError(404, "NOT_FOUND", "Appointment not found");
  return row;
}

function buildTags(input: { salonHandle: string; stylistHandle: string; brandTag: string; serviceTag: string }) {
  return [
    input.salonHandle,
    input.stylistHandle,
    input.brandTag,
    "#SalonX",
    input.serviceTag,
    "#HairTransformation",
  ];
}

export const appointmentFlowService = {
  async getFlow(salonId: string, appointmentId: string) {
    const appt = await getAppointmentOrThrow(salonId, appointmentId);

    const hasBefore = Boolean(appt.media?.beforeUrl);
    const hasAfter = Boolean(appt.media?.afterUrl);
    const nextBooked =
      appt.nextVisitPlan?.bookedAppointmentId != null
        ? await prisma.appointment.findFirst({
            where: { id: appt.nextVisitPlan.bookedAppointmentId, salonId },
            select: { id: true, startAt: true, endAt: true, status: true },
          })
        : null;

    return {
      appointment: appt,
      gates: {
        hasBefore,
        hasAfter,
        careRating: appt.careCardFeedback?.rating ?? null,
        nextBookedAppointmentId: nextBooked?.id ?? null,
      },
      nextBooked,
    };
  },

  async upsertMedia(salonId: string, appointmentId: string, input: { beforeUrl?: string | null; afterUrl?: string | null }) {
    await getAppointmentOrThrow(salonId, appointmentId);

    const beforeUrl = input.beforeUrl === null ? null : input.beforeUrl;
    const afterUrl = input.afterUrl === null ? null : input.afterUrl;

    return prisma.appointmentMedia.upsert({
      where: { appointmentId },
      create: {
        appointmentId,
        beforeUrl: beforeUrl ?? undefined,
        afterUrl: afterUrl ?? undefined,
        beforeCapturedAt: beforeUrl ? new Date() : undefined,
        afterCapturedAt: afterUrl ? new Date() : undefined,
      },
      update: {
        beforeUrl: input.beforeUrl !== undefined ? beforeUrl : undefined,
        afterUrl: input.afterUrl !== undefined ? afterUrl : undefined,
        beforeCapturedAt: input.beforeUrl ? new Date() : undefined,
        afterCapturedAt: input.afterUrl ? new Date() : undefined,
      },
    });
  },

  async bookNextAppointment(salonId: string, appointmentId: string, input: { startAt: Date; endAt: Date }) {
    const appt = await getAppointmentOrThrow(salonId, appointmentId);
    if (input.endAt <= input.startAt) {
      throw new HttpError(400, "VALIDATION_ERROR", "endAt must be after startAt");
    }

    const created = await prisma.appointment.create({
      data: {
        salonId,
        clientId: appt.clientId,
        startAt: input.startAt,
        endAt: input.endAt,
        status: "BOOKED",
        primaryStylistId: appt.primaryStylistId ?? undefined,
        seriesId: appt.seriesId ?? appointmentId,
      },
      select: { id: true, startAt: true, endAt: true, status: true },
    });

    await prisma.appointmentNextVisitPlan.upsert({
      where: { appointmentId },
      create: {
        appointmentId,
        suggestedDate: created.startAt,
        bookedAppointmentId: created.id,
      },
      update: {
        suggestedDate: created.startAt,
        bookedAppointmentId: created.id,
      },
    });

    return { booked: created };
  },

  async submitCareRating(salonId: string, appointmentId: string, rating: number) {
    await getAppointmentOrThrow(salonId, appointmentId);
    return prisma.appointmentCareCardFeedback.upsert({
      where: { appointmentId },
      create: { appointmentId, rating, ratedAt: new Date() },
      update: { rating, ratedAt: new Date() },
    });
  },

  async buildRampPost(salonId: string, appointmentId: string) {
    const appt = await getAppointmentOrThrow(salonId, appointmentId);

    const clientName = appt.client.fullName ?? "Client";
    const services = appt.services.map((s) => s.nameSnapshot).filter(Boolean);
    const serviceTag = services[0] ? `#${services[0].replace(/\s+/g, "")}` : "#SalonVisit";

    const caption = `Fresh look for ${clientName}.\n\nToday: ${services.length ? services.join(", ") : "Custom service"}.\n\nBook your next visit with Salon X.`;
    const referralUrl = `https://salonx.com/ref/${appt.clientId}`;

    const tags = buildTags({
      salonHandle: "@salonx",
      stylistHandle: "@stylist",
      brandTag: "@brand",
      serviceTag,
    });

    const row = await prisma.appointmentRampPost.upsert({
      where: { appointmentId },
      create: { appointmentId, caption, referralUrl, tags },
      update: { caption, referralUrl, tags },
    });

    return { ...row, beforeUrl: appt.media?.beforeUrl ?? null, afterUrl: appt.media?.afterUrl ?? null };
  },

  async markRampPostCopied(salonId: string, appointmentId: string) {
    await getAppointmentOrThrow(salonId, appointmentId);
    return prisma.appointmentRampPost.upsert({
      where: { appointmentId },
      create: { appointmentId, caption: "", referralUrl: "", tags: [], copiedAt: new Date() },
      update: { copiedAt: new Date() },
    });
  },

  async resetFlowDemo(salonId: string, appointmentId: string) {
    await getAppointmentOrThrow(salonId, appointmentId);

    await prisma.$transaction([
      prisma.appointmentMedia.deleteMany({ where: { appointmentId } }),
      prisma.appointmentCareCardFeedback.deleteMany({ where: { appointmentId } }),
      prisma.appointmentRampPost.deleteMany({ where: { appointmentId } }),
      prisma.appointmentNextVisitPlan.updateMany({
        where: { appointmentId },
        data: { bookedAppointmentId: null },
      }),
    ]);
  },
};

