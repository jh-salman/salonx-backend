/** Engine — Muse. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "muse-engine" as const;
export { MuseRoutes } from "./routes.js";
export { museController } from "./controller.js";
export { MuseService } from "./service.js";
export { museQueries } from "./queries.js";
export type { MuseContext } from "./types.js";
