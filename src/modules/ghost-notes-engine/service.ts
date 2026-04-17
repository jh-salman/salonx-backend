import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";

/** Ghost Notes — pulse metrics for Brain (`GET .../ghost-notes/pulse`). */
export const ghostNotesEngineService = {
  async getPulseMetrics(salonId: string): Promise<Record<string, number>> {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [bookedActive, completedWeek, inProgressToday] = await Promise.all([
      prisma.appointment.count({
        where: {
          salonId,
          status: { in: [AppointmentStatus.BOOKED, AppointmentStatus.PARKED] },
        },
      }),
      prisma.appointment.count({
        where: {
          salonId,
          status: AppointmentStatus.COMPLETED,
          updatedAt: { gte: since },
        },
      }),
      prisma.appointment.count({
        where: {
          salonId,
          status: AppointmentStatus.BOOKED,
          startAt: {
            gte: new Date(new Date().toISOString().slice(0, 10)),
            lt: new Date(new Date(new Date().toISOString().slice(0, 10)).getTime() + 86400000),
          },
        },
      }),
    ]);

    return {
      bookedActive,
      completedLast7d: completedWeek,
      bookedStartingToday: inProgressToday,
    };
  },
};
