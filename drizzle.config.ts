import type { Config } from "drizzle-kit";

/**
 * Used by `npm run db:push` to create/update the tables in Neon.
 * Reads DATABASE_URL from .env.
 */
export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
} satisfies Config;
