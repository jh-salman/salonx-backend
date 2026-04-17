import { Router } from "express";

/**
 * Optional central mount for engine routers (`/api/v1/...` or `/api/engines/...`).
 * Today most routes are mounted from `app.ts`; extend this when consolidating.
 */
export const apiAssemblyRouter = Router();
