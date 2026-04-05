import { Router } from "express";

/** `/api/v1/me` — auth only (no `x-salon-id`). Profile, theme, security. */
export const userRoutes = Router();
