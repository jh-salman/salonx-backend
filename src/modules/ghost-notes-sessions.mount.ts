import type { Application, RequestHandler, Router } from "express";
import { requireAuth } from "../middleware/require-auth.js";
import { requireSalonMembership } from "../middleware/require-membership.js";
import { ghostNotesSessionsRoutes } from "./ghost-notes-engine/routes.sessions.js";

/**
 * Ghost Notes session API — spec paths `/api/sessions/*` plus `/api/v1/sessions/*`.
 * `sessionId` === `appointmentId` (Prisma `Appointment` is the visit record).
 */
export function mountGhostNotesSessionRoutes(app: Application, v1: Router, limiter: RequestHandler) {
  const chain = [requireAuth, requireSalonMembership, ghostNotesSessionsRoutes] as const;
  app.use("/api/sessions", limiter, ...chain);
  v1.use("/sessions", ...chain);
}
