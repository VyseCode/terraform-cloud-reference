import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { finishSimulatedRun } from "@/lib/simulation";
import { Run } from "@/lib/models";
import { apiError, plain } from "@/lib/http";
import { actionInput } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: NextRequest, context: Context) {
  try { await connectDB(); const { id } = await context.params; if (!Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Run not found" }, { status: 404 }); const run = await Run.findById(id).lean(); return run ? NextResponse.json(plain(run)) : NextResponse.json({ error: "Run not found" }, { status: 404 }); } catch (error) { return apiError(error); }
}
export async function PATCH(request: NextRequest, context: Context) {
  try { await connectDB(); const { id } = await context.params; if (!Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Run not found" }, { status: 404 }); const parsed = actionInput.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid run action" }, { status: 400 });
    const run = await finishSimulatedRun(id, parsed.data.action);
    const actionLabel = { approve: "approved", reject: "rejected", cancel: "canceled" }[parsed.data.action];
    await recordAudit("run." + actionLabel, "run", id, actionLabel + " simulated run #" + run.runNumber + " in " + run.workspaceName);
    return NextResponse.json(plain(run.toObject()));
  } catch (error) { const status = error instanceof Error && error.message === "Run not found" ? 404 : error instanceof Error && error.message.includes("Only a pending") ? 409 : 500; return apiError(error, status); }
}
