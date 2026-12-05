import { Types } from "mongoose";
import { Resource, Run, Workspace } from "@/lib/models";
import { makeSafePlan } from "@/lib/plan";

export async function createSimulatedRun(workspaceId: string) {
  if (!Types.ObjectId.isValid(workspaceId)) throw new Error("Workspace not found");
  const workspace = await Workspace.findByIdAndUpdate(workspaceId, { $inc: { latestRunNumber: 1 } }, { new: true });
  if (!workspace) throw new Error("Workspace not found");
  const runNumber = workspace.latestRunNumber;
  const [vpc, service] = await Promise.all([
    Resource.findOne({ workspaceId: workspace._id, address: "aws_vpc.core" }).lean(),
    Resource.findOne({ workspaceId: workspace._id, address: "demo_service.application" }).lean(),
  ]);
  const plan = makeSafePlan(
    workspace.name,
    runNumber,
    vpc?.attributes as Record<string, unknown> | undefined,
    service?.attributes as Record<string, unknown> | undefined,
  );
  const run = await Run.create({ workspaceId: workspace._id, workspaceName: workspace.name, runNumber, status: "planned", message: "Simulated plan · awaiting review", initiator: "workspace-admin", source: "UI · local simulation", changes: plan.changes, planOutput: plan.output });
  return run;
}

export async function finishSimulatedRun(runId: string, action: "approve" | "reject" | "cancel") {
  if (!Types.ObjectId.isValid(runId)) throw new Error("Run not found");
  const run = await Run.findById(runId);
  if (!run) throw new Error("Run not found");
  if (run.status !== "planned") throw new Error("Only a pending simulated run can be changed");
  if (action === "approve") {
    for (const change of run.changes) {
      if (change.action === "delete") {
        await Resource.deleteOne({ workspaceId: run.workspaceId, address: change.address });
        continue;
      }
      const value = change.after && typeof change.after === "object" ? change.after as Record<string, unknown> : {};
      await Resource.updateOne({ workspaceId: run.workspaceId, address: change.address }, { $set: { workspaceId: run.workspaceId, workspaceName: run.workspaceName, address: change.address, type: change.type, name: change.name, provider: "simulation.local", status: "managed", attributes: value, lastChangedAt: new Date() } }, { upsert: true });
    }
    run.status = "applied";
  } else {
    run.status = action === "reject" ? "discarded" : "canceled";
  }
  run.finishedAt = new Date();
  await run.save();
  return run;
}
