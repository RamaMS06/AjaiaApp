import { sql } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { db } from "@/server/db/client";

export async function GET() {
  // Without this, Cache Components would prerender the response at build time.
  await connection();
  try {
    await db.run(sql`select 1`);
    return NextResponse.json({ ok: true, db: "ok" });
  } catch (error) {
    console.error("Health check failed", error);
    return NextResponse.json({ ok: false, db: "error" }, { status: 503 });
  }
}
