import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { startCrons } from "./cron/index.js";
import {
  startWorkers,
  stopWorkers,
  closePublishQueue,
} from "./neural-fabric/index.js";
import { closeBullConnection } from "./neural-fabric/bullmq-connection.js";

if (env.RUN_WORKERS_IN_PROCESS) {
  startWorkers();
  console.log("[neural-fabric] RUN_WORKERS_IN_PROCESS=1 — workers run inside API process");
}

startCrons();

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Salon X API listening on port ${env.PORT} (${env.NODE_ENV})`);
  if (env.REDIS_URL && !env.RUN_WORKERS_IN_PROCESS) {
    console.log("[neural-fabric] start workers in another terminal: npm run worker");
  }
  if (env.RESEND_API_KEY) {
    console.log(
      "[invites] Resend is configured — member invite emails will be sent (check Resend dashboard if delivery fails).",
    );
  } else {
    console.log("[invites] RESEND_API_KEY not set — invite rows are created but no email is sent.");
  }
});

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  await stopWorkers();
  await closePublishQueue();
  await closeBullConnection();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
