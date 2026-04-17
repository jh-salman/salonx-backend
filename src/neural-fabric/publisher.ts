import { Queue } from "bullmq";
import type { EventName } from "./events.js";
import { getBullConnection } from "./bullmq-connection.js";
import { DOMAIN_EVENTS_QUEUE } from "./queues.js";

let queue: Queue | null = null;

function getQueue(): Queue | null {
  const connection = getBullConnection();
  if (!connection) return null;
  if (!queue) {
    queue = new Queue(DOMAIN_EVENTS_QUEUE, { connection });
  }
  return queue;
}

export async function closePublishQueue(): Promise<void> {
  if (queue) {
    await queue.close();
    queue = null;
  }
}

/**
 * Enqueue a domain event for BullMQ workers. No-op (dev log only) when `REDIS_URL` is unset.
 */
export async function publish(
  event: EventName,
  payload: object,
  opts?: { delay?: number },
): Promise<void> {
  const q = getQueue();
  if (!q) {
    if (process.env.NODE_ENV === "development") {
      console.debug(`[neural-fabric] publish (no queue): ${event}`, payload);
    }
    return;
  }

  await q.add(event, payload, {
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 5000 },
    ...(opts?.delay != null ? { delay: opts.delay } : {}),
  });
}
