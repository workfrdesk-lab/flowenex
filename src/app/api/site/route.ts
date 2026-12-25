import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { currentAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await pool.query("SELECT site_name,contact_email,contact_phone,page_content,setup_completed FROM site_settings WHERE id=1");
    const projects = await pool.query("SELECT id,title,category,description,image_url,display_order FROM projects ORDER BY display_order,id");
    const setup = result.rows[0];
    return NextResponse.json({ setupCompleted: setup?.setup_completed ?? false, siteName: setup?.site_name ?? "FLOWENEX", contactEmail: setup?.contact_email ?? "", contactPhone: setup?.contact_phone ?? "", pageContent: setup?.page_content ?? {}, projects: projects.rows });
  } catch {
    return NextResponse.json({ error: "Database unavailable. Check DATABASE_URL and run db/schema.sql." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!await currentAdmin()) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    const body = await request.json() as { siteName?: unknown; contactEmail?: unknown; contactPhone?: unknown; pageContent?: unknown; projects?: unknown };
    if (typeof body.siteName !== "string" || typeof body.contactEmail !== "string" || typeof body.contactPhone !== "string" || typeof body.pageContent !== "object" || body.pageContent === null || !Array.isArray(body.projects)) {
      return NextResponse.json({ error: "Invalid site data." }, { status: 400 });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("UPDATE site_settings SET site_name=$1,contact_email=$2,contact_phone=$3,page_content=$4,updated_at=NOW() WHERE id=1", [body.siteName.trim(), body.contactEmail.trim(), body.contactPhone.trim(), JSON.stringify(body.pageContent)]);
      await client.query("DELETE FROM projects");
      for (const [index, project] of body.projects.entries()) {
        if (typeof project !== "object" || project === null) continue;
        const item = project as Record<string, unknown>;
        if (typeof item.title !== "string" || !item.title.trim()) continue;
        await client.query("INSERT INTO projects(title,category,description,image_url,display_order) VALUES($1,$2,$3,$4,$5)", [item.title.trim(), typeof item.category === "string" ? item.category : "", typeof item.description === "string" ? item.description : "", typeof item.image_url === "string" ? item.image_url : "", index]);
      }
      await client.query("COMMIT");
      return NextResponse.json({ ok: true });
    } catch {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Could not save site data." }, { status: 500 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }
}
