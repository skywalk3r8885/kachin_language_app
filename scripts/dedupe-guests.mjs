/**
 * Tidy up guest rows.
 *
 *   npm run guests:check     show what would change (changes nothing)
 *   npm run guests:fix       apply it
 *
 * Two jobs:
 *
 *  1. Backfill `name_key` on guest rows. Guests find their progress again by
 *     typing their name, and that search matches on this column — rows created
 *     before it existed have it empty, so they can't be found yet.
 *
 *  2. Merge duplicate guests. Before name recovery existed, coming back on a
 *     new device made a brand-new row with the same name, so one learner can
 *     be spread across several rows. The one with the most points wins and the
 *     rest are deleted.
 *
 * Clerk accounts are left alone — they're keyed by their session, not a name,
 * and two signed-in people are allowed to share a first name.
 */
import { neon } from "@neondatabase/serverless";

import { normaliseAnswer } from "../lib/content/compare.ts";

const apply = process.argv.includes("--apply");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Run with: node --env-file=.env ...");
  process.exit(1);
}

const sql = neon(url);

const rows = await sql`
  select user_id, display_name, points, created_at, updated_at
  from user_progress
  where user_id like 'guest:%'
  order by points desc, updated_at desc
`;

console.log(`${rows.length} guest rows.\n`);

/** Group by the same forgiving key the app searches on. */
const groups = new Map();
for (const row of rows) {
  const key = normaliseAnswer(row.display_name ?? "");
  if (!key) continue;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
}

const duplicates = [...groups.entries()].filter(([, list]) => list.length > 1);

if (duplicates.length === 0) {
  console.log("No duplicate guest names.");
} else {
  console.log(`Duplicate names (${duplicates.length}):\n`);
  for (const [key, list] of duplicates) {
    // Rows arrive highest-points first, so the first is the keeper.
    const [keep, ...drop] = list;
    console.log(`  "${keep.display_name}"  (key: ${key})`);
    console.log(`    KEEP   ${keep.user_id}  ${keep.points} pts`);
    for (const row of drop) {
      console.log(`    DELETE ${row.user_id}  ${row.points} pts`);
    }
    console.log("");
  }
}

if (!apply) {
  console.log("Dry run — nothing changed. Re-run with --apply to do it.");
  process.exit(0);
}

let deleted = 0;
for (const [, list] of duplicates) {
  const [, ...drop] = list;
  for (const row of drop) {
    await sql`delete from user_progress where user_id = ${row.user_id}`;
    deleted += 1;
  }
}

// Backfill every surviving guest row so name recovery works for them.
const survivors = await sql`
  select user_id, display_name from user_progress where user_id like 'guest:%'
`;

let keyed = 0;
for (const row of survivors) {
  const key = normaliseAnswer(row.display_name ?? "");
  if (!key) continue;
  await sql`update user_progress set name_key = ${key} where user_id = ${row.user_id}`;
  keyed += 1;
}

console.log(`Deleted ${deleted} duplicate rows.`);
console.log(`Set name_key on ${keyed} guest rows.`);
