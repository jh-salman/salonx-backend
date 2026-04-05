import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import pino from "pino";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { auth } from "./lib/auth.js";
import { createErrorHandler } from "./middleware/error-handler.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { requireAuth } from "./middleware/require-auth.js";
import { requireSalonMembership } from "./middleware/require-salon.js";
import { healthRoutes } from "./modules/health/routes.health.js";
import { appointmentRoutes } from "./modules/appointment/routes.appointment.js";

function createLogger() {
  if (env.NODE_ENV === "development") {
    return pino({
      level: "debug",
      transport: {
        target: "pino-pretty",
        options: { colorize: true },
      },
    });
  }
  return pino({ level: "info" });
}

export function createApp() {
  const app = express();
  const logger = createLogger();

  if (env.TRUST_PROXY) app.set("trust proxy", 1);

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      logger.info(
        {
          requestId: req.requestId,
          method: req.method,
          path: req.path,
          status: res.statusCode,
          ms: Date.now() - start,
        },
        "http",
      );
    });
    next();
  });

  app.use("/health", healthRoutes);

  app.use("/api/auth", toNodeHandler(auth));

  const v1Limiter = rateLimit({
    windowMs: 60_000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const v1 = express.Router();
  v1.use(v1Limiter);
  v1.use("/appointments", requireAuth, requireSalonMembership, appointmentRoutes);

  app.use("/api/v1", v1);

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
