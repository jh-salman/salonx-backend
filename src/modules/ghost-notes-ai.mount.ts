import type { Application, RequestHandler, Router } from "express";
import { requireAuth } from "../middleware/require-auth.js";
import { requireSalonMembership } from "../middleware/require-membership.js";
import { ghostNotesAiRoutes } from "./ghost-notes-engine/routes.ai.js";

/** Ghost Notes AI helpers — `/api/ai/*` + `/api/v1/ai/*`. */
export function mountGhostNotesAiRoutes(app: Application, v1: Router, limiter: RequestHandler) {
  const chain = [requireAuth, requireSalonMembership, ghostNotesAiRoutes] as const;
  app.use("/api/ai", limiter, ...chain);
  v1.use("/ai", ...chain);
}
