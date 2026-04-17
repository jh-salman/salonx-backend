import type { Response } from "express";

/** Active SSE streams keyed by session or stylist id (stub registry). */
const streams = new Map<string, Response>();

export function getStreamRegistry(): Map<string, Response> {
  return streams;
}
