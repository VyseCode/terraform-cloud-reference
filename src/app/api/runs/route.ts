import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Run } from "@/lib/models";
import { plain, apiError } from "@/lib/http";

export async function GET(request: NextRequest) {
  try { await connectDB(); const search = request.nextUrl.searchParams.get("q")?.trim(); const filter = search ? { $or: [{ workspaceName: { $regex: search, $options: "i" } }, { status: { $regex: search, $options: "i" } }, { message: { $regex: search, $options: "i" } }] } : {};
    const runs = await Run.find(filter).sort({ createdAt: -1 }).limit(100).lean(); return NextResponse.json(runs.map(plain));
  } catch (error) { return apiError(error); }
}
