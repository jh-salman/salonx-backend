import IORedis from "ioredis";
import { env } from "../config/env.js";

let shared: IORedis | null = null;

/** Single Redis connection for BullMQ Queue + Worker (lazy). */
export function getBullConnection(): IORedis | null {
  if (!env.REDIS_URL) return null;
  if (!shared) {
    shared = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }
  return shared;
}

export async function closeBullConnection(): Promise<void> {
  if (shared) {
    await shared.quit();
    shared = null;
  }
}
