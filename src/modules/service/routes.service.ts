import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireSalonRoles } from "../../middleware/require-membership.js";
import { serviceController } from "./controllers.service.js";

/** `/api/v1/services` — salon catalog services (`x-salon-id` required). */
export const serviceRoutes = Router();

serviceRoutes.get("/", asyncHandler(serviceController.list));
serviceRoutes.get("/:serviceId", asyncHandler(serviceController.get));

serviceRoutes.post(
  "/",
  requireSalonRoles("OWNER", "ADMIN", "STYLIST"),
  asyncHandler(serviceController.create),
);

serviceRoutes.patch(
  "/:serviceId",
  requireSalonRoles("OWNER", "ADMIN", "STYLIST"),
  asyncHandler(serviceController.update),
);

serviceRoutes.delete(
  "/:serviceId",
  requireSalonRoles("OWNER", "ADMIN", "STYLIST"),
  asyncHandler(serviceController.remove),
);

/**
 * `/api/v1/public/...` — salon website catalog (no auth).
 *
 * - `GET .../salons/:salonSlug/services`
 * - `GET .../salons/:salonSlug/services/:serviceId`
 */
export const servicePublicRoutes = Router();

servicePublicRoutes.get("/salons/:salonSlug/services", asyncHandler(serviceController.listPublicBySalonSlug));
servicePublicRoutes.get(
  "/salons/:salonSlug/services/:serviceId",
  asyncHandler(serviceController.getPublicBySalonSlugAndServiceId),
);
