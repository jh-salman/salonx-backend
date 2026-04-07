import type { RequestHandler } from "express";
import type { SalonMembershipRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "./http-error.js";
import { asyncHandler } from "./async-handler.js";

export const SALON_HEADER = "x-salon-id";

/**
 * Requires `Authorization` (via `requireAuth`) + `x-salon-id` + a `SalonMembership` row for this user.
 * Sets `req.salonId` and `req.salonRole`.
 */
export const requireSalonMembership: RequestHandler = asyncHandler(async (req, _res, next) => {
  const salonId = (req.get(SALON_HEADER) ?? "").trim();

  if (!salonId) {
    throw new HttpError(400, "SALON_REQUIRED", `Missing ${SALON_HEADER} header`);
  }

  const userId = req.auth?.user.id;
  if (!userId) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required");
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
