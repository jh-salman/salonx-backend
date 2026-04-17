import { Router } from "express";

export { emitToSession, emitToStylist } from "./events.js";
export { getStreamRegistry } from "./streams.js";

export const realtimeRouter = Router();

/** SSE / live streams — add routes when implementing Brain / Nexus live updates. */
