import { NextResponse } from "next/server";
import { databaseSource, pool } from "@/lib/db";
import { passwordHash } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    await pool.query("SELECT 1");
    const result = await pool.query<{ setup_completed: boolean }>("SELECT setup_completed FROM site_settings WHERE id=1");
    return NextResponse.json({ configured: true, setupCompleted: result.rows[0]?.setup_completed ?? false });
  } catch {
    return NextResponse.json({ configured: false, setupCompleted: false, databaseSource, error: `Cannot connect to ${databaseSource}.` }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { siteName?: unknown; username?: unknown; password?: unknown };
    const siteName = typeof body.siteName === "string" ? body.siteName.trim() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (siteName.length < 2 || username.length < 3 || password.length < 12) {
      return NextResponse.json({ error: "Enter a site name, a username (at least 3 characters), and a password (at least 12 characters)." }, { status: 400 });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const state = await client.query<{ setup_completed: boolean }>("SELECT setup_completed FROM site_settings WHERE id=1 FOR UPDATE");
      if (state.rows[0]?.setup_completed) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Initial setup is already complete." }, { status: 409 });
      }
      await client.query("INSERT INTO admins(username,password_hash) VALUES($1,$2)", [username, passwordHash(password)]);
      await client.query("UPDATE site_settings SET site_name=$1,setup_completed=TRUE,updated_at=NOW() WHERE id=1", [siteName]);
      await client.query("COMMIT");
      return NextResponse.json({ ok: true });
    } catch (error) {
      await client.query("ROLLBACK");
      const message = error instanceof Error && "code" in error && error.code === "23505" ? "That administrator username is already in use." : "Could not complete setup.";
      return NextResponse.json({ error: message }, { status: 400 });
    } finally {
      client.release();
    }
  } catch {
    const message = error instanceof Error && error.message.includes("permission denied") ? "PostgreSQL connected, but this user cannot create databases. Grant CREATEDB or create the database manually." : error instanceof Error ? error.message : "Database setup failed.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
