import "dotenv/config";
import { env } from "./config/env.js";
import { closeBullConnection } from "./neural-fabric/bullmq-connection.js";
import { closePublishQueue, startWorkers, stopWorkers } from "./neural-fabric/index.js";

if (!env.REDIS_URL) {
  console.error("REDIS_URL is required for the worker process.");
  process.exit(1);
}

startWorkers();
console.log(`Salon X worker listening on Redis (${env.NODE_ENV})`);

async function shutdown(signal: string) {
  console.log(`${signal} received, stopping workers`);
  await stopWorkers();
  await closePublishQueue();
  await closeBullConnection();
  process.exit(0);
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
