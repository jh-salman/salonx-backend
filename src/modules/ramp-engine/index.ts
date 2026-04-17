/** Engine — Ramp. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "ramp-engine" as const;
export { RampRoutes } from "./routes.js";
export { rampController } from "./controller.js";
export { RampService } from "./service.js";
export { rampQueries } from "./queries.js";
export type { RampContext } from "./types.js";
