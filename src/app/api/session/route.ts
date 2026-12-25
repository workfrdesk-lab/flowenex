import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth";
export const runtime = "nodejs";
export async function GET() {
  try { const admin = await currentAdmin(); return NextResponse.json({ authenticated: Boolean(admin), username: admin?.username ?? null }); }
  catch { return NextResponse.json({ authenticated: false, error: "Database unavailable." }, { status: 503 }); }
}
