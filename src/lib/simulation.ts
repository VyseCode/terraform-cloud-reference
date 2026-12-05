import { Types } from "mongoose";
import { Resource, Run, Workspace } from "@/lib/models";

export async function createSimulatedRun(workspaceId: string) {
  if (!Types.ObjectId.isValid(workspaceId)) throw new Error("Workspace not found");
  const workspace = await Workspace.findByIdAndUpdate(workspaceId, { $inc: { latestRunNumber: 1 } }, { new: true });
  if (!workspace) throw new Error("Workspace not found");
  const runNumber = workspace.latestRunNumber;
  const vpc = await Resource.findOne({ workspaceId: workspace._id, address: "aws_vpc.core" }).lean();
  const before = vpc?.attributes ?? { cidr_block: "10.40.0.0/16", environment: "demo" };
  const after = { ...before, tags: { simulation: "local-only", revision: "plan-" + runNumber } };
  const changes = [
    { action: "update", address: "aws_vpc.core", type: "aws_vpc", name: "core", before, after },
    { action: "create", address: "demo_service.application", type: "demo_service", name: "application", before: null, after: { tier: "web", simulated: true, revision: "plan-" + runNumber } },
  ];
  const planOutput = [
    "Terraform Cloud Reference · SIMULATED PLAN",
    "────────────────────────────────────────────",
    "No Terraform CLI, providers, cloud APIs, or infrastructure targets were used.",
    "Workspace: " + workspace.name + "  ·  Run: #" + runNumber,
    "",
    "Plan: 1 to add, 1 to change, 0 to destroy.",
    "",
    "~ aws_vpc.core",
    "  ~ tags.simulation = \"local-only\"",
    "  + tags.revision  = \"plan-" + runNumber + "\"",
    "",
    "+ demo_service.application",
    "  + tier      = \"web\"",
    "  + simulated = true",
    "",
    "This output is deterministic demonstration data. Approve only changes the local reference database. No real apply is possible.",
  ].join("\n");
  const run = await Run.create({ workspaceId: workspace._id, workspaceName: workspace.name, runNumber, status: "planned", message: "Simulated plan · awaiting review", initiator: "workspace-admin", source: "UI · local simulation", changes, planOutput });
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
