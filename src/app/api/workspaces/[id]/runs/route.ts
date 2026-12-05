import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { createSimulatedRun } from "@/lib/simulation";
import { apiError, plain } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };
export async function POST(_request: NextRequest, context: Context) {
  try { await connectDB(); const { id } = await context.params; if (!Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    const run = await createSimulatedRun(id); await recordAudit("run.plan.created", "run", String(run._id), "Created simulated plan #" + run.runNumber + " for " + run.workspaceName); return NextResponse.json(plain(run.toObject()), { status: 201 });
  } catch (error) { const status = error instanceof Error && error.message === "Workspace not found" ? 404 : 500; return apiError(error, status); }
}
