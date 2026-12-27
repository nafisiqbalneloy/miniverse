import "server-only";
import { createHash } from "node:crypto";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { LIVE_URL, SITE_URL } from "@/lib/site";
import { pool } from "./db";

function secret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  // Nothing extra to set up: the database address is already a server-only secret, so the login key is made from it.
  return createHash("sha256").update(`miniverse-login:${process.env.DATABASE_URL}`).digest("hex");
}
/** Addresses this deployment answers on, besides the main one. */
const hosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((h) => `https://${h}`);
const base =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : SITE_URL;

/** Google login turns on when both keys are set. */
export const hasGoogle = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

function make() {
  return betterAuth({
    baseURL: base,
    trustedOrigins: [...hosts, SITE_URL, LIVE_URL],
    secret: secret(),
    database: pool(),
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 72 },
    socialProviders: hasGoogle()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            prompt: "select_account",
          },
        }
      : {},
    onAPIError: { errorURL: "/login" },
    user: { deleteUser: { enabled: true } },
    rateLimit: { enabled: process.env.RATE_LIMIT !== "off", storage: "database" },
    advanced: { ipAddress: { ipAddressHeaders: ["x-forwarded-for"] } },
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}
let made: ReturnType<typeof make> | undefined;
export const auth = () => (made ??= make());
