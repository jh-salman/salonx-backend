import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";

export type ListClientsQuery = {
  q?: string;
  take?: number;
};

const defaultTake = 200;
const maxTake = 500;

export const clientService = {
  async listForSalon(salonId: string, query: ListClientsQuery) {
    const take = Math.min(query.take ?? defaultTake, maxTake);
    const where: Prisma.ClientWhereInput = { salonId };

    const q = query.q?.trim();
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }

    return prisma.client.findMany({
      where,
      orderBy: [{ fullName: "asc" }],
      take,
      select: {
        id: true,
        salonId: true,
        fullName: true,
        phone: true,
        photoUrl: true,
        notes: true,
        stripeCustomerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async getById(salonId: string, clientId: string) {
    const row = await prisma.client.findFirst({
      where: { id: clientId, salonId },
      select: {
        id: true,
        salonId: true,
        fullName: true,
        phone: true,
        photoUrl: true,
        notes: true,
        stripeCustomerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Client not found");
    }
    return row;
  },

  async create(
    salonId: string,
    data: {
      fullName: string;
      phone?: string | null;
      photoUrl?: string | null;
      notes?: string | null;
    },
  ) {
    return prisma.client.create({
      data: {
        salonId,
        fullName: data.fullName,
        phone: data.phone ?? undefined,
        photoUrl: data.photoUrl ?? undefined,
        notes: data.notes ?? undefined,
      },
      select: {
        id: true,
        salonId: true,
        fullName: true,
        phone: true,
        photoUrl: true,
        notes: true,
        stripeCustomerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async update(
    salonId: string,
    clientId: string,
    data: {
      fullName?: string;
      phone?: string | null;
      photoUrl?: string | null;
      notes?: string | null;
    },
  ) {
    await this.getById(salonId, clientId);

    return prisma.client.update({
      where: { id: clientId },
      data: {
        ...(data.fullName !== undefined && { fullName: data.fullName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.photoUrl !== undefined && { photoUrl: data.photoUrl }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
      select: {
        id: true,
        salonId: true,
        fullName: true,
        phone: true,
        photoUrl: true,
        notes: true,
        stripeCustomerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  /** Paginated visit history for Ghost Notes Screen 2 header / history sheet (most recent first). */
  async listSessionHistory(
    salonId: string,
    clientId: string,
    query: { page?: number; take?: number },
  ) {
    await this.getById(salonId, clientId);
    const take = Math.min(Math.max(query.take ?? 10, 1), 50);
    const page = Math.max(query.page ?? 1, 1);
    const skip = (page - 1) * take;

    const where = { salonId, clientId };

    const [items, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        orderBy: { startAt: "desc" },
        skip,
        take,
        select: {
          id: true,
          startAt: true,
          endAt: true,
          status: true,
          bookingNotes: true,
          services: {
            select: { nameSnapshot: true, completed: true, orderIndex: true },
            orderBy: { orderIndex: "asc" },
          },
          consultation: { select: { personalNotes: true, techniqueNotes: true } },
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    return {
      items,
      page,
      take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
      hasMore: skip + items.length < total,
    };
  },

  async delete(salonId: string, clientId: string) {
    try {
      const result = await prisma.client.deleteMany({
        where: { id: clientId, salonId },
      });
      if (result.count === 0) {
        throw new HttpError(404, "NOT_FOUND", "Client not found");
      }
    } catch (e) {
      if (e instanceof HttpError) throw e;
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
        throw new HttpError(
          409,
          "CONFLICT",
          "Cannot delete client with existing appointments; remove or reassign appointments first",
        );
      }
      throw e;
    }
  },
};
