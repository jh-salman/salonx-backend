import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { productController } from "./controllers.product.js";

/** `/api/v1/products` — retail catalog per salon. */
export const productRoutes = Router();

productRoutes.get("/", asyncHandler(productController.list));
productRoutes.post("/", asyncHandler(productController.create));
productRoutes.get("/:productId", asyncHandler(productController.get));
productRoutes.patch("/:productId", asyncHandler(productController.patch));
productRoutes.delete("/:productId", asyncHandler(productController.remove));
