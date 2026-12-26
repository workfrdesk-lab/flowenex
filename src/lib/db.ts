import fs from "node:fs";
import path from "node:path";
import type { Pool as MysqlPool, PoolConnection, RowDataPacket } from "mysql2/promise";

type Queryable = { query<T = RowDataPacket>(sql: string, values?: unknown[]): Promise<{ rows: T[] }> };
type DatabaseConnection = Queryable & { release(): void };
type DatabasePool = Queryable & { connect(): Promise<DatabaseConnection> };
type RawPool = MysqlPool;
const globalForPool = globalThis as typeof globalThis & { flowenexPool?: RawPool; flowenexReady?: Promise<RawPool> };
const host = process.env.MYSQL_HOST || "localhost";
const port = Number(process.env.MYSQL_PORT || 3306);
const user = process.env.MYSQL_USER || "flowenex_admin";
const password = process.env.MYSQL_PASSWORD || "";
const database = process.env.MYSQL_DATABASE || "flowenex";
export const databaseUrl = process.env.DATABASE_URL?.trim() || `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
export const databaseSource = process.env.DATABASE_URL?.trim() ? "DATABASE_URL" : "local MySQL";

function mysqlModule(): typeof import("mysql2/promise") { return require("mysql2/promise") as typeof import("mysql2/promise"); }
function mysqlConfig(connectionLimit: number, includeDatabase: boolean) {
  if (process.env.DATABASE_URL?.trim()) {
    const url = new URL(process.env.DATABASE_URL);
    return { host: url.hostname, port: Number(url.port || 3306), user: decodeURIComponent(url.username), password: decodeURIComponent(url.password), ...(includeDatabase ? { database: decodeURIComponent(url.pathname.replace(/^\//, "")) } : {}), connectionLimit, connectTimeout: 5000 };
  }
  return { host, port, user, password, ...(includeDatabase ? { database } : {}), connectionLimit, connectTimeout: 5000 };
}
function adaptSql(sql: string): string {
  return sql.replace(/\$\d+/g, "?").replace(/NOW\(\)\s*\+\s*\(\?\s*\*\s*INTERVAL\s*'1 second'\)/gi, "DATE_ADD(NOW(), INTERVAL ? SECOND)");
}
function wrapConnection(connection: PoolConnection): DatabaseConnection {
  return {
    query: async <T = RowDataPacket>(sql: string, values: unknown[] = []) => {
      const [rows] = await connection.query(adaptSql(sql), values);
      return { rows: (Array.isArray(rows) ? rows : []) as T[] };
    },
    release: () => connection.release(),
  };
}
export async function ensureDatabase(): Promise<RawPool> {
  if (globalForPool.flowenexReady) return globalForPool.flowenexReady;
  globalForPool.flowenexReady = (async () => {
    const { createPool } = mysqlModule();
    const bootstrap = createPool(mysqlConfig(1, false));
    try { await bootstrap.query("CREATE DATABASE IF NOT EXISTS `" + database.replaceAll("`", "``") + "`"); }
    finally { await bootstrap.end(); }
    const target = globalForPool.flowenexPool ?? createPool({ ...mysqlConfig(10, true), waitForConnections: true, queueLimit: 0 });
    const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
    for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) await target.query(statement);
    globalForPool.flowenexPool = target;
    return target;
  })().catch((error) => { globalForPool.flowenexReady = undefined; throw error; });
  return globalForPool.flowenexReady;
}
export const pool: DatabasePool = {
  query: async <T = RowDataPacket>(sql: string, values: unknown[] = []) => {
    const target = await ensureDatabase();
    const [rows] = await target.query(adaptSql(sql), values);
    return { rows: (Array.isArray(rows) ? rows : []) as T[] };
  },
  connect: async () => wrapConnection(await (await ensureDatabase()).getConnection()),
};