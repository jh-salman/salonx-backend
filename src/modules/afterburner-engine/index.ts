/** Engine — Afterburner. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "afterburner-engine" as const;
export { AfterburnerRoutes } from "./routes.js";
export { afterburnerController } from "./controller.js";
export { AfterburnerService } from "./service.js";
export { afterburnerQueries } from "./queries.js";
export type { AfterburnerContext } from "./types.js";
