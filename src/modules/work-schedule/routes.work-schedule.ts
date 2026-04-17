import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireSalonRoles } from "../../middleware/require-membership.js";
import { workScheduleController } from "./controllers.work-schedule.js";

/** `/api/v1/work-schedule` — `StylistWeeklyAvailability` (per user, per salon). */
export const workScheduleRoutes = Router();

workScheduleRoutes.get("/me", asyncHandler(workScheduleController.getMine));
workScheduleRoutes.put("/me", asyncHandler(workScheduleController.putMine));
workScheduleRoutes.get(
  "/members/:userId",
  requireSalonRoles("OWNER", "ADMIN"),
  asyncHandler(workScheduleController.getMember),
);
