import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { Workspace } from "@/lib/models";
import { apiError, plain } from "@/lib/http";
import { policyInput } from "@/lib/validation";

type Context = { params: Promise<{ workspaceId: string }> };
export async function GET(_request: NextRequest, context: Context) {
  try { await connectDB(); const { workspaceId } = await context.params; if (!Types.ObjectId.isValid(workspaceId)) return NextResponse.json({ error: "Workspace not found" }, { status: 404 }); const workspace = await Workspace.findById(workspaceId).select("name slug policyChecks").lean(); return workspace ? NextResponse.json(plain(workspace)) : NextResponse.json({ error: "Workspace not found" }, { status: 404 }); } catch (error) { return apiError(error); }
}
export async function PATCH(request: NextRequest, context: Context) {
  try { await connectDB(); const { workspaceId } = await context.params; if (!Types.ObjectId.isValid(workspaceId)) return NextResponse.json({ error: "Workspace not found" }, { status: 404 }); const parsed = policyInput.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid policy settings" }, { status: 400 });
    const current = await Workspace.findById(workspaceId); if (!current) return NextResponse.json({ error: "Workspace not found" }, { status: 404 }); const old = new Map<string, string>((current.policyChecks as Array<{ name: string; description: string }>).map((check) => [check.name, check.description]));
    current.policyChecks = parsed.data.checks.map((check) => ({ ...check, description: old.get(check.name) ?? check.name, updatedAt: new Date() })); await current.save(); await recordAudit("policy.settings.updated", "workspace", workspaceId, "Updated policy settings for " + current.name); return NextResponse.json(plain(current.toObject()));
  } catch (error) { return apiError(error); }
}
