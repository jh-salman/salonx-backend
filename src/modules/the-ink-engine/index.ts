/** Engine — The Ink. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "the-ink-engine" as const;
export { TheInkRoutes } from "./routes.js";
export { theInkController } from "./controller.js";
export { TheInkService } from "./service.js";
export { theInkQueries } from "./queries.js";
export type { TheInkContext } from "./types.js";
