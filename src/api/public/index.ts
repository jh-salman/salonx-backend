import { Router } from "express";
import { careRoutes } from "./care.routes.js";
import { intakeRoutes } from "./intake.routes.js";

/**
 * Unauthenticated web routes: pre-arrival intake, public care card HTML, etc.
 * Mount from `app.ts` when implementing Ghost Notes / The Ink public pages.
 */
export function createPublicWebRouter(): Router {
  const r = Router();
  r.use("/intake", intakeRoutes);
  r.use("/care", careRoutes);
  return r;
}
