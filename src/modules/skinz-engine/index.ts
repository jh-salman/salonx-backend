/** Engine — Skinz. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "skinz-engine" as const;
export { SkinzRoutes } from "./routes.js";
export { skinzController } from "./controller.js";
export { SkinzService } from "./service.js";
export { skinzQueries } from "./queries.js";
export type { SkinzContext } from "./types.js";
