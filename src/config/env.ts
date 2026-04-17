import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  CORS_ORIGINS: z
    .string()
    .optional()
    .transform((s) =>
      s
        ? s.split(",").map((o) => o.trim()).filter(Boolean)
        : ["http://localhost:8081", "http://localhost:19006"],
    ),
  TRUST_PROXY: z
    .string()
    .optional()
    .transform((v) => v === "1" || v === "true"),
  /** Resend API key — when set, org invite emails are sent via https://resend.com */
  RESEND_API_KEY: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  /** From address for invites, e.g. `SalonX <invite@yourdomain.com>` (domain must be verified in Resend) */
  INVITE_EMAIL_FROM: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  /** Overrides `EXPO_APP_URL_SCHEME` in `invite-app-scheme.ts` if set (must match app `scheme`) */
  INVITE_APP_SCHEME: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  /** If true, accepting an org invite requires `user.emailVerified` (Better Auth org plugin) */
  REQUIRE_EMAIL_VERIFICATION_ON_INVITE: z
    .string()
    .optional()
    .transform((v) => v === "1" || v === "true"),

  /** Cloudinary (media uploads) */
  CLOUDINARY_CLOUD_NAME: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  CLOUDINARY_API_KEY: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  CLOUDINARY_API_SECRET: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  CLOUDINARY_FOLDER: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : "salonx")),

  /** Optional — BullMQ / caching (`system/SalonX_FolderStructure.md`) */
  REDIS_URL: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),

  /**
   * When true, the HTTP process also runs BullMQ workers (dev convenience).
   * In production prefer a dedicated `npm run worker` process to avoid duplicate consumers.
   */
  RUN_WORKERS_IN_PROCESS: z
    .string()
    .optional()
    .transform((v) => v === "1" || v === "true"),

  /** BullMQ worker concurrency (session.complete and future handlers). */
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(100).default(5),

  /** OpenAI (ChatGPT API) — Ghost Notes `/api/.../ai/*` when set; otherwise rule-based fallback */
  OPENAI_API_KEY: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
  /** e.g. gpt-4o-mini, gpt-4o */
  OPENAI_MODEL: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : undefined)),
});

export const env = envSchema.parse(process.env);
