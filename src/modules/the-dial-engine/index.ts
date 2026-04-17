/** Engine — The Dial. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "the-dial-engine" as const;
export { TheDialRoutes } from "./routes.js";
export { theDialController } from "./controller.js";
export { TheDialService } from "./service.js";
export { theDialQueries } from "./queries.js";
export type { TheDialContext } from "./types.js";
