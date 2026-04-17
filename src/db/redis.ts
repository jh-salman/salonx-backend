import { env } from "../config/env.js";

/** Redis URL for BullMQ / cache. Connect in workers when `REDIS_URL` is set. */
export function getRedisUrl(): string | undefined {
  return env.REDIS_URL;
}
