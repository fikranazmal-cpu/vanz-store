import { NextResponse } from "next/server";
import { getSql, databaseConfigured, ensureTable } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const student = { name: "Fikran Azmal", nim: "241011700677" };
  if (!databaseConfigured()) {
    return NextResponse.json({ status: "error", database: "not_configured", student }, { status: 503 });
  }

  try {
    await ensureTable();
    const sql = getSql();
    await sql`SELECT 1 AS database_connection`;
    return NextResponse.json({
      status: "healthy",
      database: "connected",
      student,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ status: "error", database: "disconnected", student }, { status: 503 });
  }
}
