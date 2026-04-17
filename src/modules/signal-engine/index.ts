/** Engine — Signal. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "signal-engine" as const;
export { SignalRoutes } from "./routes.js";
export { signalController } from "./controller.js";
export { SignalService } from "./service.js";
export { signalQueries } from "./queries.js";
export type { SignalContext } from "./types.js";
