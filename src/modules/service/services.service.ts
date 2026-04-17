import type { Prisma, PriceType } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";

const serviceInclude = {
  assignedUser: {
    select: { id: true, name: true, image: true },
  },
} satisfies Prisma.ServiceInclude;

/** Same rows as staff API; used for salon website / booking UI (no auth). */
const publicServiceInclude = serviceInclude;

export type CreateServiceInput = {
  name: string;
  description?: string | null;
  durationMin?: number | null;
  priceCents?: number | null;
  priceType?: PriceType;
  calendarColor?: string | null;
  requireDeposit?: boolean;
  depositCents?: number | null;
  assignedUserId?: string | null;
};

export type UpdateServiceInput = Partial<CreateServiceInput>;

export const serviceService = {
  async getSalonBySlug(slug: string) {
    const salon = await prisma.salon.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true },
    });
    if (!salon) {
      throw new HttpError(404, "SALON_NOT_FOUND", "Salon not found");
    }
    return salon;
  },

  /** Public catalog for website — resolve by `Salon.slug`. */
  async listPublicBySalonSlug(salonSlug: string) {
    const salon = await this.getSalonBySlug(salonSlug);
    const services = await prisma.service.findMany({
      where: { salonId: salon.id },
      orderBy: [{ name: "asc" }],
      include: publicServiceInclude,
    });
    return { salon, services };
  },

  async getPublicBySalonSlugAndServiceId(salonSlug: string, serviceId: string) {
    const salon = await this.getSalonBySlug(salonSlug);
    const row = await prisma.service.findFirst({
      where: { id: serviceId, salonId: salon.id },
      include: publicServiceInclude,
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Service not found");
    }
    return { salon, service: row };
  },

  async listForSalon(salonId: string) {
    return prisma.service.findMany({
      where: { salonId },
      orderBy: [{ name: "asc" }],
      include: serviceInclude,
    });
  },

  async getById(salonId: string, serviceId: string) {
    const row = await prisma.service.findFirst({
      where: { id: serviceId, salonId },
      include: serviceInclude,
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Service not found");
    }
    return row;
  },

  async assertAssignedUserInSalon(salonId: string, userId: string) {
    const m = await prisma.salonMembership.findUnique({
      where: { salonId_userId: { salonId, userId } },
    });
    if (!m) {
      throw new HttpError(400, "INVALID_ASSIGNED_USER", "User is not a member of this salon");
    }
  },

  async create(salonId: string, input: CreateServiceInput) {
    if (input.assignedUserId) {
      await this.assertAssignedUserInSalon(salonId, input.assignedUserId);
    }

    return prisma.service.create({
      data: {
        salonId,
        name: input.name,
        description: input.description ?? undefined,
        durationMin: input.durationMin ?? undefined,
        priceCents: input.priceCents ?? undefined,
        priceType: input.priceType ?? "FIXED",
        calendarColor: input.calendarColor ?? undefined,
        requireDeposit: input.requireDeposit ?? false,
        depositCents: input.depositCents ?? undefined,
        assignedUserId: input.assignedUserId ?? undefined,
      },
      include: serviceInclude,
    });
  },

  async update(salonId: string, serviceId: string, input: UpdateServiceInput) {
    await this.getById(salonId, serviceId);

    if (input.assignedUserId !== undefined && input.assignedUserId !== null) {
      await this.assertAssignedUserInSalon(salonId, input.assignedUserId);
    }

    const data: Prisma.ServiceUpdateInput = {};

    if (input.name !== undefined) data.name = input.name;
    if (input.description !== undefined) data.description = input.description;
    if (input.durationMin !== undefined) data.durationMin = input.durationMin;
    if (input.priceCents !== undefined) data.priceCents = input.priceCents;
    if (input.priceType !== undefined) data.priceType = input.priceType;
    if (input.calendarColor !== undefined) data.calendarColor = input.calendarColor;
    if (input.requireDeposit !== undefined) data.requireDeposit = input.requireDeposit;
    if (input.depositCents !== undefined) data.depositCents = input.depositCents;
    if (input.assignedUserId !== undefined) {
      data.assignedUser = input.assignedUserId
        ? { connect: { id: input.assignedUserId } }
        : { disconnect: true };
    }

    return prisma.service.update({
      where: { id: serviceId },
      data,
      include: serviceInclude,
    });
  },

  async delete(salonId: string, serviceId: string) {
    const result = await prisma.service.deleteMany({
      where: { id: serviceId, salonId },
    });
    if (result.count === 0) {
      throw new HttpError(404, "NOT_FOUND", "Service not found");
    }
  },
};
