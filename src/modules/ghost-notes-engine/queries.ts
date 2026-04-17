import { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { appointmentFullInclude } from "../appointment/services.appointment.js";

export const ghostNotesAppointmentInclude = {
  ...appointmentFullInclude,
  media: true,
} satisfies Prisma.AppointmentInclude;

export const ghostNotesQueries = {
  async findAppointmentForGhostNotes(salonId: string, appointmentId: string) {
    return prisma.appointment.findFirst({
      where: { id: appointmentId, salonId },
      include: ghostNotesAppointmentInclude,
    });
  },

  async findPriorCompletedVisit(
    salonId: string,
    clientId: string,
    excludeAppointmentId: string,
    beforeStartAt: Date,
  ) {
    return prisma.appointment.findFirst({
      where: {
        salonId,
        clientId,
        id: { not: excludeAppointmentId },
        status: AppointmentStatus.COMPLETED,
        startAt: { lt: beforeStartAt },
      },
      orderBy: { startAt: "desc" },
      select: {
        id: true,
        startAt: true,
        services: { select: { nameSnapshot: true }, orderBy: { orderIndex: "asc" } },
        consultation: { select: { personalNotes: true } },
      },
    });
  },
};
