import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { clientController } from "./controllers.client.js";

/** `/api/v1/clients` — tenant-scoped clients. */
export const clientRoutes = Router();

clientRoutes.get("/", asyncHandler(clientController.list));
clientRoutes.post("/", asyncHandler(clientController.create));
clientRoutes.get("/:clientId/history", asyncHandler(clientController.sessionHistory));
clientRoutes.get("/:clientId", asyncHandler(clientController.get));
clientRoutes.patch("/:clientId", asyncHandler(clientController.patch));
clientRoutes.delete("/:clientId", asyncHandler(clientController.remove));
