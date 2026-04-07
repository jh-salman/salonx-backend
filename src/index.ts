import { env } from "./config/env.js";
import { createApp } from "./app.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Salon X API listening on port ${env.PORT} (${env.NODE_ENV})`);
  if (env.RESEND_API_KEY) {
    console.log(
      "[invites] Resend is configured — member invite emails will be sent (check Resend dashboard if delivery fails).",
    );
  } else {
    console.log("[invites] RESEND_API_KEY not set — invite rows are created but no email is sent.");
  }
});

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
