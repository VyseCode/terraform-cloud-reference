import { AuditEvent } from "@/lib/models";

export async function recordAudit(action: string, resourceType: string, resourceId: string, details: string) {
  await AuditEvent.create({ action, resourceType, resourceId, details, actor: "workspace-admin" });
}
