import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { passwordMatches, SESSION_COOKIE, SESSION_SECONDS, tokenDigest } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { username?: unknown; password?: unknown };
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const result = await pool.query<{ id: number; password_hash: string }>("SELECT id,password_hash FROM admins WHERE username=$1", [username]);
    const admin = result.rows[0];
    if (!admin || !passwordMatches(password, admin.password_hash)) return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    const token = randomBytes(32).toString("base64url");
    await pool.query("INSERT INTO admin_sessions(admin_id,token_hash,expires_at) VALUES($1,$2,NOW()+($3 * INTERVAL '1 second'))", [admin.id, tokenDigest(token), SESSION_SECONDS]);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_SECONDS });
    return response;
  } catch {
    return NextResponse.json({ error: "Database unavailable. Check DATABASE_URL." }, { status: 503 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
