import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ghostNotesController } from "./controller.js";

export const GhostNotesRoutes = Router();

GhostNotesRoutes.get("/pulse", asyncHandler(ghostNotesController.getPulse));
