/** Engine — Ghost Notes. See `system/SalonX_FolderStructure.md`. */
export const ENGINE = "ghost-notes-engine" as const;
export { GhostNotesRoutes } from "./routes.js";
export { ghostNotesSessionsRoutes } from "./routes.sessions.js";
export { ghostNotesAiRoutes } from "./routes.ai.js";
export { ghostNotesController } from "./controller.js";
export { ghostNotesEngineService } from "./service.js";
export { ghostNotesQueries } from "./queries.js";
export { ghostNotesAiRules, ghostNotesAiService } from "./services.ai.js";
export type { GhostNotesContext } from "./types.js";
