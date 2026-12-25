import fs from "node:fs";
import path from "node:path";
import type { Pool as PgPool } from "pg";

const globalForPool = globalThis as typeof globalThis & { flowenexPool?: PgPool; flowenexReady?: Promise<PgPool> };
const user = process.env.POSTGRES_USER || process.env.PGUSER || "postgres";
const password = process.env.POSTGRES_PASSWORD || process.env.PGPASSWORD;
const host = process.env.POSTGRES_HOST || process.env.PGHOST || "localhost";
const port = process.env.POSTGRES_PORT || process.env.PGPORT || "5432";
const database = process.env.POSTGRES_DB || process.env.PGDATABASE || "flowenex";
const localDatabaseUrl = `postgresql://${encodeURIComponent(user)}${password ? `:${encodeURIComponent(password)}` : ""}@${host}:${port}/${database}`;
export const databaseUrl = process.env.DATABASE_URL?.trim() || localDatabaseUrl;
export const databaseSource = process.env.DATABASE_URL?.trim() ? "DATABASE_URL" : "local PostgreSQL";
function pgModule(): typeof import("pg") { return require("pg") as typeof import("pg"); }
function maintenanceUrl(): string { const parsed = new URL(databaseUrl); parsed.pathname = "/postgres"; return parsed.toString(); }
function quoteIdentifier(value: string): string { return `"${value.replaceAll('"', '""')}"`; }
export async function ensureDatabase(): Promise<PgPool> {
  if (globalForPool.flowenexReady) return globalForPool.flowenexReady;
  globalForPool.flowenexReady = (async () => {
    const { Pool } = pgModule();
    let target = globalForPool.flowenexPool ?? new Pool({ connectionString: databaseUrl, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
    try { await target.query("SELECT 1"); } catch {
      await target.end().catch(() => undefined);
      const maintenance = new Pool({ connectionString: maintenanceUrl(), max: 1, connectionTimeoutMillis: 5_000 });
      try { const exists = await maintenance.query<{ exists: boolean }>("SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname=$1) AS exists", [database]); if (!exists.rows[0]?.exists) await maintenance.query(`CREATE DATABASE ${quoteIdentifier(database)}`); } finally { await maintenance.end(); }
      target = new Pool({ connectionString: databaseUrl, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
    }
    const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
    await target.query(schema);
    globalForPool.flowenexPool = target;
    return target;
  })();
  return globalForPool.flowenexReady;
}
export const pool = { query: async (...args: Parameters<PgPool["query"]>) => (await ensureDatabase()).query(...args), connect: async () => (await ensureDatabase()).connect() } as Pick<PgPool, "query" | "connect">;
