import { NextResponse } from "next/server";
import { databaseSource, pool } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [settings, projects] = await Promise.all([
      pool.query("SELECT site_name,contact_email,contact_phone,page_content,setup_completed FROM site_settings WHERE id=1"),
      pool.query("SELECT id,title,category,description,image_url FROM projects ORDER BY display_order,id"),
    ]);
    const row = settings.rows[0];
    if (!row) return NextResponse.json({ setup_completed: false, projects: [] });
    return NextResponse.json({ ...row, projects: projects.rows });
  } catch {
    return NextResponse.json({ setup_completed: false, databaseSource, error: `Cannot connect to ${databaseSource}.` }, { status: 503 });
  }
}
