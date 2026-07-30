import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

/**
 * The database connection, or null when DATABASE_URL isn't set.
 *
 * Null is a supported state, not a broken one: without a database the app
 * keeps every learner on localStorage and works exactly as it did before.
 * That means you can run and deploy this without a database and add one later
 * without touching any screen.
 */
const url = process.env.DATABASE_URL;

export const db = url ? drizzle(neon(url), { schema }) : null;

export const isDatabaseConfigured = Boolean(url);

export { schema };
