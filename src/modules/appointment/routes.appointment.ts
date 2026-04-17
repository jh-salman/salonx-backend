import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { appointmentController } from "./controllers.appointment.js";

export const appointmentRoutes = Router();

appointmentRoutes.get("/", asyncHandler(appointmentController.list));
appointmentRoutes.post("/", asyncHandler(appointmentController.create));
appointmentRoutes.get("/:appointmentId", asyncHandler(appointmentController.get));
appointmentRoutes.patch("/:appointmentId", asyncHandler(appointmentController.patch));
appointmentRoutes.delete("/:appointmentId", asyncHandler(appointmentController.remove));

/** Appointment flow (8-screen demo) helpers */
appointmentRoutes.get("/:appointmentId/flow", asyncHandler(appointmentController.getFlow));
appointmentRoutes.patch("/:appointmentId/media", asyncHandler(appointmentController.upsertMedia));
appointmentRoutes.post("/:appointmentId/next-booking", asyncHandler(appointmentController.bookNext));
appointmentRoutes.post("/:appointmentId/care-card/rating", asyncHandler(appointmentController.submitCareRating));
appointmentRoutes.post("/:appointmentId/ramp-post/build", asyncHandler(appointmentController.buildRampPost));
appointmentRoutes.post("/:appointmentId/ramp-post/copied", asyncHandler(appointmentController.markRampPostCopied));
appointmentRoutes.post("/:appointmentId/flow/reset", asyncHandler(appointmentController.resetFlowDemo));
