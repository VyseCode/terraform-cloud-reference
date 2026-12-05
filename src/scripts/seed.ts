import { connectDB } from "@/lib/db";
import { AuditEvent, Organization, Project, Resource, Run, Workspace } from "@/lib/models";

const checks = [
  { name: "cost-estimation", description: "Estimate monthly change cost", status: "passed", enforcement: "advisory" },
  { name: "required-tags", description: "Require owner and environment tags", status: "passed", enforcement: "soft-mandatory" },
  { name: "approved-regions", description: "Limit resources to approved regions", status: "advisory", enforcement: "hard-mandatory" },
];
const variables = [
  { key: "region", valueMasked: "••••••••", category: "terraform", sensitive: true, description: "Default deployment region (masked demo value)" },
  { key: "environment", valueMasked: "••••••••", category: "terraform", sensitive: true, description: "Environment label (masked demo value)" },
  { key: "TF_LOG", valueMasked: "••••••••", category: "env", sensitive: true, description: "Logging configuration (masked demo value)" },
];

async function seed() {
  await connectDB();
  await Organization.updateOne({ slug: "acme-platform" }, { $setOnInsert: { name: "Acme Platform", slug: "acme-platform", description: "Platform engineering organization" } }, { upsert: true });
  await Project.updateOne({ slug: "platform" }, { $setOnInsert: { name: "Platform", slug: "platform", orgSlug: "acme-platform", description: "Shared platform services" } }, { upsert: true });
  await Project.updateOne({ slug: "applications" }, { $setOnInsert: { name: "Applications", slug: "applications", orgSlug: "acme-platform", description: "Application environments and services" } }, { upsert: true });
  await Project.updateOne({ slug: "security" }, { $setOnInsert: { name: "Security", slug: "security", orgSlug: "acme-platform", description: "Security controls and compliance workspaces" } }, { upsert: true });

  const workspaceSeeds = [
    { name: "production-network", description: "Shared network foundations", projectName: "Platform", tags: ["network", "production"], latestRunNumber: 36 },
    { name: "staging-app", description: "Application staging environment", projectName: "Applications", tags: ["app", "staging"], latestRunNumber: 18 },
    { name: "observability", description: "Monitoring and telemetry services", projectName: "Platform", tags: ["monitoring", "shared"], latestRunNumber: 12 },
  ];
  for (const item of workspaceSeeds) {
    const slug = item.name;
    await Workspace.updateOne({ slug }, { $setOnInsert: { ...item, slug, orgSlug: "acme-platform", executionMode: "remote-simulation", terraformVersion: "1.9.8", workingDirectory: "/", policyChecks: checks, variableVersions: [{ version: 3, createdAt: new Date("2026-11-18T14:35:00Z"), variables }] } }, { upsert: true });
  }
  const workspaces = await Workspace.find({}).lean();
  for (const workspace of workspaces) {
    const resourceFixtures = [
      { address: "aws_vpc.core", type: "aws_vpc", name: "core", attributes: { cidr_block: "10.40.0.0/16", enable_dns_support: true, environment: "demo" } },
      { address: "aws_subnet.private_a", type: "aws_subnet", name: "private_a", attributes: { cidr_block: "10.40.1.0/24", availability_zone: "region-a", environment: "demo" } },
    ];
    for (const resource of resourceFixtures) {
      await Resource.updateOne({ workspaceId: workspace._id, address: resource.address }, { $setOnInsert: { ...resource, workspaceId: workspace._id, workspaceName: workspace.name, provider: "simulation.local", status: "managed", lastChangedAt: new Date("2026-11-18T14:35:00Z") } }, { upsert: true });
    }
    const runNumber = workspace.latestRunNumber || 1;
    await Run.updateOne({ workspaceId: workspace._id, runNumber }, { $setOnInsert: { workspaceId: workspace._id, workspaceName: workspace.name, runNumber, status: "applied", message: "Initial state snapshot · simulated", initiator: "workspace-admin", source: "seed", changes: [], planOutput: "Terraform Cloud Reference · safe local simulation\n\nNo Terraform CLI or providers were invoked.\nInitial workspace state was seeded as demonstration data.", createdAt: new Date("2026-11-18T14:35:00Z"), finishedAt: new Date("2026-11-18T14:36:00Z") } }, { upsert: true });
  }
  await AuditEvent.updateOne({ action: "workspace.seeded", resourceId: "production-network" }, { $setOnInsert: { action: "workspace.seeded", actor: "seed-script", resourceType: "workspace", resourceId: "production-network", details: "Initial demonstration workspace and state created" } }, { upsert: true });
  const [organizations, projects, workspacesCount, runs, resources, policies, audits] = await Promise.all([
    Organization.countDocuments(), Project.countDocuments(), Workspace.countDocuments(), Run.countDocuments(), Resource.countDocuments(), Workspace.countDocuments({ "policyChecks.0": { $exists: true } }), AuditEvent.countDocuments(),
  ]);
  console.log(JSON.stringify({ organizations, projects, workspaces: workspacesCount, runs, resources, policyWorkspaces: policies, auditEvents: audits }, null, 2));
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { const mongoose = await import("mongoose"); await mongoose.default.disconnect(); });
