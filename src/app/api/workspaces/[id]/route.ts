import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { Resource, Run, Workspace } from "@/lib/models";
import { apiError, plain } from "@/lib/http";
import { workspaceInput } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: NextRequest, context: Context) {
  try { await connectDB(); const { id } = await context.params; if (!Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    const [workspace, resources, runs] = await Promise.all([Workspace.findById(id).lean(), Resource.find({ workspaceId: id }).sort({ address: 1 }).lean(), Run.find({ workspaceId: id }).sort({ runNumber: -1 }).limit(12).lean()]);
    if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    return NextResponse.json({ workspace: plain(workspace), resources: resources.map(plain), runs: runs.map(plain) });
  } catch (error) { return apiError(error); }
}
export async function PATCH(request: NextRequest, context: Context) {
  try { await connectDB(); const { id } = await context.params; if (!Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    const parsed = workspaceInput.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid workspace" }, { status: 400 });
    const workspace = await Workspace.findByIdAndUpdate(id, { $set: parsed.data }, { new: true, runValidators: true }).lean();
    if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    await recordAudit("workspace.updated", "workspace", id, "Updated simulated workspace " + workspace.name); return NextResponse.json(plain(workspace));
  } catch (error) { return apiError(error); }
}
