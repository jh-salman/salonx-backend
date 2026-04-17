import { Worker, type Job } from "bullmq";
import { env } from "../config/env.js";
import { getBullConnection } from "./bullmq-connection.js";
import { EVENTS } from "./events.js";
export type { EventName } from "./events.js";
export { EVENTS } from "./events.js";
export { publish, closePublishQueue } from "./publisher.js";
import { DOMAIN_EVENTS_QUEUE } from "./queues.js";
import { runSessionComplete } from "./workers/session.complete.worker.js";

const workers: Worker[] = [];

/**
 * Start BullMQ consumers. Safe to call once per process.
 * Requires `REDIS_URL`. No-op when unset (API can still publish if Redis added later — restart workers).
 */
export function startWorkers(): void {
  const connection = getBullConnection();
  if (!connection) {
    console.log("[neural-fabric] REDIS_URL unset — workers not started");
    return;
  }

  if (workers.length > 0) {
    console.warn("[neural-fabric] startWorkers called twice — ignoring");
    return;
  }

  const w = new Worker(
    DOMAIN_EVENTS_QUEUE,
    async (job: Job) => {
      switch (job.name) {
        case EVENTS.SESSION_COMPLETE:
          await runSessionComplete(job.data);
          break;
        default:
          console.warn(`[neural-fabric] no handler for job name: ${job.name}`);
      }
    },
    { connection, concurrency: env.WORKER_CONCURRENCY },
  );

  w.on("failed", (job: Job | undefined, err: Error) => {
    console.error(`[neural-fabric] job failed ${job?.name}`, err);
  });

  workers.push(w);
  console.log(`[neural-fabric] worker started (queue=${DOMAIN_EVENTS_QUEUE}, concurrency=${env.WORKER_CONCURRENCY})`);
}

export async function stopWorkers(): Promise<void> {
  await Promise.all(workers.map((x) => x.close()));
  workers.length = 0;
}
