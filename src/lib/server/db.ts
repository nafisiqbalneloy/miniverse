import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

const keep = globalThis as unknown as { miniversePool?: Pool };

/** One small pool per server. The address comes from DATABASE_URL (Neon sets it in Vercel). */
export function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. See the README.");
  return (keep.miniversePool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
  }));
}
export async function rows<T extends QueryResultRow>(sql: string, args: unknown[] = []) {
  return (await pool().query<T>(sql, args)).rows;
}
export async function transaction<T>(work: (c: PoolClient) => Promise<T>) {
  const c = await pool().connect();
  try {
    await c.query("begin");
    const out = await work(c);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
