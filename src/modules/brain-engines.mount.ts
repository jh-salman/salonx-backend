import type { Application, RequestHandler, Router } from "express";
import { requireAuth } from "../middleware/require-auth.js";
import { requireSalonMembership } from "../middleware/require-membership.js";
import { AfterburnerRoutes } from "./afterburner-engine/routes.js";
import { EmpireRoutes } from "./empire-engine/routes.js";
import { GhostNotesRoutes } from "./ghost-notes-engine/routes.js";
import { MuseRoutes } from "./muse-engine/routes.js";
import { RampRoutes } from "./ramp-engine/routes.js";
import { SignalRoutes } from "./signal-engine/routes.js";
import { SkinzRoutes } from "./skinz-engine/routes.js";
import { TheDialRoutes } from "./the-dial-engine/routes.js";
import { TheInkRoutes } from "./the-ink-engine/routes.js";

/**
 * Brain dashboard polls `/pulse` on each engine (developer note).
 * Mounts both `/api/<name>` (spec paths) and `/api/v1/<name>` for API consistency.
 */
const BRAIN_ENGINES: Array<{ path: string; router: Router }> = [
  { path: "/ghost-notes", router: GhostNotesRoutes },
  { path: "/empire", router: EmpireRoutes },
  { path: "/muse", router: MuseRoutes },
  { path: "/signal", router: SignalRoutes },
  { path: "/ramp", router: RampRoutes },
  { path: "/ink", router: TheInkRoutes },
  { path: "/referrals", router: AfterburnerRoutes },
  { path: "/skinz", router: SkinzRoutes },
  { path: "/dial", router: TheDialRoutes },
];

/** `limiter` should match `/api/v1` (e.g. same `express-rate-limit` instance) so spec `/api/...` paths are not wide-open. */
export function mountBrainEngineRoutes(app: Application, v1: Router, limiter: RequestHandler) {
  for (const { path, router } of BRAIN_ENGINES) {
    const chain = [requireAuth, requireSalonMembership, router] as const;
    app.use(`/api${path}`, limiter, ...chain);
    v1.use(path, ...chain);
  }
}
