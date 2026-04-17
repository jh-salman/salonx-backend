import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ghostNotesSessionsController } from "./controllers.sessions.js";

export const ghostNotesSessionsRoutes = Router();

/** More specific routes first */
ghostNotesSessionsRoutes.post(
  "/:sessionId/complete",
  asyncHandler(ghostNotesSessionsController.complete),
);
ghostNotesSessionsRoutes.get("/:appointmentId", asyncHandler(ghostNotesSessionsController.get));
ghostNotesSessionsRoutes.patch("/:sessionId", asyncHandler(ghostNotesSessionsController.patch));
