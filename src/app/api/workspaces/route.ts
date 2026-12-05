import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { Workspace } from "@/lib/models";
import { apiError, plain } from "@/lib/http";
import { workspaceInput } from "@/lib/validation";

export async function GET() {
  try { await connectDB(); const rows = await Workspace.find({}).sort({ name: 1 }).lean(); return NextResponse.json(rows.map(plain)); }
  catch (error) { return apiError(error); }
}
export async function POST(request: NextRequest) {
  try {
    await connectDB(); const parsed = workspaceInput.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid workspace" }, { status: 400 });
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (await Workspace.exists({ slug })) return NextResponse.json({ error: "A workspace with this name already exists" }, { status: 409 });
    const workspace = await Workspace.create({ ...parsed.data, slug, orgSlug: "acme-platform", executionMode: "remote-simulation", policyChecks: [
      { name: "cost-estimation", description: "Estimate monthly change cost", status: "passed", enforcement: "advisory" },
      { name: "required-tags", description: "Require owner and environment tags", status: "passed", enforcement: "soft-mandatory" },
      { name: "approved-regions", description: "Limit resources to approved regions", status: "advisory", enforcement: "hard-mandatory" },
    ], variableVersions: [] });
    await recordAudit("workspace.created", "workspace", String(workspace._id), "Created simulated workspace " + workspace.name);
    return NextResponse.json(plain(workspace.toObject()), { status: 201 });
  } catch (error) { return apiError(error); }
}
