import { z } from "zod";

export const workspaceInput = z.object({
  name: z.string().trim().min(2).max(64),
  description: z.string().trim().max(240).default(""),
  projectName: z.string().trim().min(1).max(64).default("Platform"),
  terraformVersion: z.string().trim().regex(/^\d+\.\d+\.\d+$/).default("1.9.8"),
  workingDirectory: z.string().trim().max(120).default("/"),
  tags: z.array(z.string().trim().min(1).max(32)).max(8).default([]),
});
export const policyInput = z.object({
  checks: z.array(z.object({
    name: z.string().min(1),
    status: z.enum(["passed", "advisory", "failed"]),
    enforcement: z.enum(["hard-mandatory", "soft-mandatory", "advisory"]),
  })).min(1).max(12),
});
export const actionInput = z.object({ action: z.enum(["approve", "reject", "cancel"]) });
