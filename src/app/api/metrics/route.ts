import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Project, Resource, Run, Workspace } from "@/lib/models";
import { apiError } from "@/lib/http";

export async function GET() {
  try {
    await connectDB();
    const [workspaces, queuedRuns, resources, projects, policyRows] = await Promise.all([
      Workspace.countDocuments(),
      Run.countDocuments({ status: "planned" }),
      Resource.countDocuments(),
      Project.countDocuments(),
      Workspace.aggregate([{ $unwind: "$policyChecks" }, { $count: "total" }]),
    ]);
    return NextResponse.json({ workspaces, queuedRuns, resources, projects, policyChecks: policyRows[0]?.total ?? 0 });
  } catch (error) { return apiError(error); }
}
