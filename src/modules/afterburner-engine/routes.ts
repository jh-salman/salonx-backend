import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { sendEnginePulse } from "../engine-pulse.js";

export const AfterburnerRoutes = Router();

AfterburnerRoutes.get(
  "/pulse",
  asyncHandler(async (_req, res) => {
    sendEnginePulse(res, "REFERRALS");
  }),
);
