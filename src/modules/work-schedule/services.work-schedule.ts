import { DayOfWeek, type StylistWeeklyAvailability } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";

const DAY_ORDER: DayOfWeek[] = [
  DayOfWeek.MON,
  DayOfWeek.TUE,
  DayOfWeek.WED,
  DayOfWeek.THU,
  DayOfWeek.FRI,
  DayOfWeek.SAT,
  DayOfWeek.SUN,
];

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function sortKey(day: DayOfWeek): number {
  return DAY_ORDER.indexOf(day);
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map((x) => Number(x));
  return h * 60 + m;
}

export type DaySlotInput = {
  dayOfWeek: DayOfWeek;
  available: boolean;
  startTime?: string;
  endTime?: string;
};

async function assertMemberInSalon(salonId: string, userId: string) {
  const m = await prisma.salonMembership.findUnique({
    where: { salonId_userId: { salonId, userId } },
    select: { id: true },
  });
  if (!m) {
    throw new HttpError(404, "NOT_FOUND", "User is not a member of this salon");
  }
}

function validateSlots(days: DaySlotInput[]) {
  const seen = new Set<DayOfWeek>();
  for (const d of days) {
    if (seen.has(d.dayOfWeek)) {
      throw new HttpError(400, "VALIDATION_ERROR", `Duplicate dayOfWeek: ${d.dayOfWeek}`);
    }
    seen.add(d.dayOfWeek);

    const start = d.startTime ?? "09:00";
    const end = d.endTime ?? "17:00";
    if (!TIME_RE.test(start) || !TIME_RE.test(end)) {
      throw new HttpError(
        400,
        "VALIDATION_ERROR",
        "startTime and endTime must be HH:mm (24-hour, e.g. 09:00)",
      );
    }
    if (d.available && timeToMinutes(end) <= timeToMinutes(start)) {
      throw new HttpError(
        400,
        "VALIDATION_ERROR",
        "endTime must be after startTime when available is true",
      );
    }
  }
}

function sortByWeekday(rows: StylistWeeklyAvailability[]) {
  return [...rows].sort((a, b) => sortKey(a.dayOfWeek) - sortKey(b.dayOfWeek));
}

export const workScheduleService = {
  async listForUser(salonId: string, userId: string): Promise<StylistWeeklyAvailability[]> {
    await assertMemberInSalon(salonId, userId);
    const rows = await prisma.stylistWeeklyAvailability.findMany({
      where: { salonId, userId },
    });
    return sortByWeekday(rows);
  },

  /**
   * Replaces all weekly rows for this user in the salon (sparse ok: 0–7 days).
   * Times are local strings in the salon’s `Salon.timezone` (not interpreted server-side).
   */
  async replaceWeek(
    salonId: string,
    userId: string,
    days: DaySlotInput[],
  ): Promise<StylistWeeklyAvailability[]> {
    await assertMemberInSalon(salonId, userId);
    validateSlots(days);

    await prisma.$transaction(async (tx) => {
      await tx.stylistWeeklyAvailability.deleteMany({ where: { salonId, userId } });
      if (days.length === 0) return;
      await tx.stylistWeeklyAvailability.createMany({
        data: days.map((d) => ({
          salonId,
          userId,
          dayOfWeek: d.dayOfWeek,
          available: d.available,
          startTime: d.startTime ?? "09:00",
          endTime: d.endTime ?? "17:00",
        })),
      });
    });

    const rows = await prisma.stylistWeeklyAvailability.findMany({
      where: { salonId, userId },
    });
    return sortByWeekday(rows);
  },
};
