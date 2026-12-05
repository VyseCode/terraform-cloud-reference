export type SafeChange = { action: "create" | "update"; address: string; type: string; name: string; before: Record<string, unknown> | null; after: Record<string, unknown> };

export function makeSafePlan(
  workspaceName: string,
  runNumber: number,
  currentVpc: Record<string, unknown> = { cidr_block: "10.40.0.0/16", environment: "demo" },
  currentService?: Record<string, unknown>,
) {
  const afterVpc = { ...currentVpc, tags: { simulation: "local-only", revision: "plan-" + runNumber } };
  const serviceAction = currentService ? "update" : "create";
  const afterService = { ...(currentService ?? {}), tier: "web", simulated: true, revision: "plan-" + runNumber };
  const changes: SafeChange[] = [
    { action: "update", address: "aws_vpc.core", type: "aws_vpc", name: "core", before: currentVpc, after: afterVpc },
    { action: serviceAction, address: "demo_service.application", type: "demo_service", name: "application", before: currentService ?? null, after: afterService },
  ];
  const creates = changes.filter((change) => change.action === "create").length;
  const updates = changes.filter((change) => change.action === "update").length;
  const servicePrefix = serviceAction === "create" ? "+" : "~";
  const serviceTierPrefix = serviceAction === "create" ? "+" : "~";
  const output = [
    "Terraform Cloud Reference · SIMULATED PLAN",
    "────────────────────────────────────────────",
    "No Terraform CLI, providers, cloud APIs, or infrastructure targets were used.",
    "Workspace: " + workspaceName + "  ·  Run: #" + runNumber,
    "",
    "Plan: " + creates + " to add, " + updates + " to change, 0 to destroy.",
    "",
    "~ aws_vpc.core",
    "  ~ tags.simulation = \"local-only\"",
    "  + tags.revision  = \"plan-" + runNumber + "\"",
    "",
    servicePrefix + " demo_service.application",
    "  " + serviceTierPrefix + " tier      = \"web\"",
    "  " + serviceTierPrefix + " simulated = true",
    "",
    "This output is deterministic demonstration data. Approval only updates local reference records. No real apply is possible.",
  ].join("\n");
  return { changes, output };
}
