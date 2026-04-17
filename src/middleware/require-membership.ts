import type { RequestHandler } from "express";
import type { SalonMembershipRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "./http-error.js";
import { asyncHandler } from "./async-handler.js";

export const SALON_HEADER = "x-salon-id";

/**
 * Requires `Authorization` (via `requireAuth`) + tenant salon + a `SalonMembership` row for this user.
 * Resolves salon: **`x-salon-id` header wins** when present; otherwise `session.activeSalonId`, else
 * the salon linked to `session.activeOrganizationId` (see `POST .../organization/set-active`).
 * Sets `req.salonId` and `req.salonRole`.
 */
export const requireSalonMembership: RequestHandler = asyncHandler(async (req, _res, next) => {
  const userId = req.auth?.user.id;
  if (!userId) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required");
  }

  const fromHeader = (req.get(SALON_HEADER) ?? "").trim();
  let salonId = fromHeader;

  if (!salonId) {
    const sessionId = req.auth?.session.id;
    if (!sessionId) {
      throw new HttpError(400, "SALON_REQUIRED", "Missing session");
    }

    const row = await prisma.session.findUnique({
      where: { id: sessionId },
      select: { activeSalonId: true, activeOrganizationId: true },
    });
    if (!row) {
      throw new HttpError(400, "SALON_REQUIRED", "Missing session");
    }

    salonId = (row.activeSalonId ?? "").trim();
    if (!salonId && row.activeOrganizationId) {
      const salon = await prisma.salon.findUnique({
        where: { organizationId: row.activeOrganizationId },
        select: { id: true },
      });
      salonId = salon?.id ?? "";
    }
  }

  if (!salonId) {
    throw new HttpError(
      400,
      "SALON_REQUIRED",
      `Missing tenant salon: send ${SALON_HEADER} or call organization set-active (active org → salon)`,
    );
  }

  const membership = await prisma.salonMembership.findUnique({
    where: { salonId_userId: { salonId, userId } },
  });

  if (!membership) {
    throw new HttpError(403, "FORBIDDEN", "No membership for this salon");
  }

  req.salonId = salonId;
  req.salonRole = membership.role;
  next();
});

/**
 * Use **after** `requireSalonMembership`. Restricts route to given salon roles.
 */
export function requireSalonRoles(...allowed: SalonMembershipRole[]): RequestHandler {
  const set = new Set(allowed);
  return asyncHandler(async (req, _res, next) => {
    const role = req.salonRole;
    if (!role || !set.has(role)) {
      throw new HttpError(403, "FORBIDDEN", "Insufficient role for this salon");
    }
    next();
  });
}
