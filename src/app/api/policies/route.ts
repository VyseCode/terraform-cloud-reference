import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/lib/models";
import { apiError, plain } from "@/lib/http";

export async function GET() { try { await connectDB(); const rows = await Workspace.find({}).select("name slug policyChecks projectName").sort({ name: 1 }).lean(); return NextResponse.json(rows.map(plain)); } catch (error) { return apiError(error); } }
