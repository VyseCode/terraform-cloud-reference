export type PolicyStatus = "passed" | "advisory" | "failed";
export type Workspace = { _id: string; name: string; slug: string; description: string; projectName: string; terraformVersion: string; workingDirectory: string; tags: string[]; executionMode: string; latestRunNumber: number; policyChecks: PolicyCheck[]; variableVersions: VariableVersion[]; createdAt: string; updatedAt: string };
export type PolicyCheck = { name: string; description: string; status: PolicyStatus; enforcement: "hard-mandatory" | "soft-mandatory" | "advisory"; updatedAt?: string };
export type Variable = { key: string; valueMasked: string; category: "env" | "terraform"; sensitive: boolean; description: string };
export type VariableVersion = { version: number; createdAt: string; variables: Variable[] };
export type Change = { action: "create" | "update" | "delete" | "no-op"; address: string; type: string; name: string; before: Record<string, unknown> | null; after: Record<string, unknown> | null };
export type Run = { _id: string; workspaceId: string; workspaceName: string; runNumber: number; status: "planned" | "applied" | "discarded" | "canceled"; message: string; initiator: string; source: string; changes: Change[]; planOutput: string; createdAt: string; finishedAt?: string | null };
export type Resource = { _id: string; workspaceId: string; address: string; type: string; name: string; provider: string; status: string; attributes: Record<string, unknown>; lastChangedAt: string };
export type AuditEvent = { _id: string; action: string; actor: string; resourceType: string; resourceId: string; details: string; createdAt: string };
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}
export function dateLabel(value?: string | null) { return value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—"; }
