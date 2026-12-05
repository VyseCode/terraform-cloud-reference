import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try { await connectDB(); return NextResponse.json({ status: "ok", database: "connected", mode: "local-simulation" }); }
  catch { return NextResponse.json({ status: "error", database: "unavailable" }, { status: 503 }); }
}
