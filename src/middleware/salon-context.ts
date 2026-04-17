import type { NextFunction, Request, Response } from "express";

/**
 * Optional: attach `x-salon-id` header to `req` for downstream handlers.
 * Full membership checks remain in `require-membership.ts`.
 */
export function attachSalonIdHeader(req: Request, _res: Response, next: NextFunction): void {
  const raw = req.header("x-salon-id");
  if (raw) (req as Request & { salonIdHeader?: string }).salonIdHeader = raw;
  next();
}
