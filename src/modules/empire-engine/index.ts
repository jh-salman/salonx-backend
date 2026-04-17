/** Engine — Empire. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "empire-engine" as const;
export { EmpireRoutes } from "./routes.js";
export { empireController } from "./controller.js";
export { EmpireService } from "./service.js";
export { empireQueries } from "./queries.js";
export type { EmpireContext } from "./types.js";
