// Creates or updates the tables in db/schema.sql. Runs by itself before every build.
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.log("No DATABASE_URL, so the tables were not checked.");
  process.exit(0);
}
const db = new pg.Client({ connectionString: url });
await db.connect();
try {
  await db.query("begin");
  await db.query("select pg_advisory_xact_lock(7261)"); // two builds at once wait for each other
  await db.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await db.query("commit");
  console.log("Tables are ready.");
} finally {
  await db.end();
}
