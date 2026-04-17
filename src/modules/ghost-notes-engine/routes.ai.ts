import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ghostNotesAiController } from "./controllers.ai.js";

/** Spec: `POST /api/ai/followup-questions` etc. — mounted at `/ai` under `/api` and `/api/v1`. */
export const ghostNotesAiRoutes = Router();

ghostNotesAiRoutes.post("/followup-questions", asyncHandler(ghostNotesAiController.followUpQuestions));
ghostNotesAiRoutes.post("/care-instructions", asyncHandler(ghostNotesAiController.careInstructions));
ghostNotesAiRoutes.post("/rebook-interval", asyncHandler(ghostNotesAiController.rebookInterval));
