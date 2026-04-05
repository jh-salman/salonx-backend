import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { bearer, twoFactor } from "better-auth/plugins";
import { prisma } from "./prisma.js";
import { env } from "../config/env.js";

/**
 * Multi-tenant workspaces use `Salon` + `SalonMembership` in Prisma (not Better Auth's organization plugin),
 * so invites and roles stay app-controlled. Auth here: sessions, email/password, bearer tokens, 2FA.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.CORS_ORIGINS,
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    bearer(),
    twoFactor({
      issuer: "Salon X",
    }),
  ],
});
