import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { sendEnginePulse } from "../engine-pulse.js";

export const MuseRoutes = Router();

MuseRoutes.get(
  "/pulse",
  asyncHandler(async (_req, res) => {
    sendEnginePulse(res, "MUSE");
  }),
);
