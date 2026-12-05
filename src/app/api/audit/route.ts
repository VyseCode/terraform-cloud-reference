import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AuditEvent } from "@/lib/models";
import { apiError, plain } from "@/lib/http";

export async function GET(request: NextRequest) { try { await connectDB(); const q = request.nextUrl.searchParams.get("q")?.trim(); const filter = q ? { $or: [{ action: { $regex: q, $options: "i" } }, { resourceType: { $regex: q, $options: "i" } }, { details: { $regex: q, $options: "i" } }] } : {}; const rows = await AuditEvent.find(filter).sort({ createdAt: -1 }).limit(100).lean(); return NextResponse.json(rows.map(plain)); } catch (error) { return apiError(error); } }
