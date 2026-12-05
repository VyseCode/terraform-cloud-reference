import mongoose, { Schema, type InferSchemaType } from "mongoose";

const policyCheckSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ["passed", "advisory", "failed"], default: "passed" },
  enforcement: { type: String, enum: ["hard-mandatory", "soft-mandatory", "advisory"], default: "soft-mandatory" },
  updatedAt: { type: Date, default: Date.now },
}, { _id: false });

const variableSchema = new Schema({
  key: { type: String, required: true },
  valueMasked: { type: String, default: "••••••••" },
  category: { type: String, enum: ["env", "terraform"], default: "terraform" },
  sensitive: { type: Boolean, default: true },
  description: { type: String, default: "" },
}, { _id: false });

const variableVersionSchema = new Schema({
  version: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  variables: { type: [variableSchema], default: [] },
}, { _id: false });

const workspaceSchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, default: "" },
  orgSlug: { type: String, required: true, default: "acme-platform" },
  projectName: { type: String, required: true, default: "Platform" },
  executionMode: { type: String, enum: ["remote-simulation", "local-simulation"], default: "remote-simulation" },
  terraformVersion: { type: String, default: "1.9.8" },
  workingDirectory: { type: String, default: "/" },
  tags: { type: [String], default: [] },
  policyChecks: { type: [policyCheckSchema], default: [] },
  variableVersions: { type: [variableVersionSchema], default: [] },
  latestRunNumber: { type: Number, default: 36 },
}, { timestamps: true });

const changeSchema = new Schema({
  action: { type: String, enum: ["create", "update", "delete", "no-op"], required: true },
  address: { type: String, required: true },
  type: { type: String, required: true },
  name: { type: String, required: true },
  before: { type: Schema.Types.Mixed, default: null },
  after: { type: Schema.Types.Mixed, default: null },
}, { _id: false });

const runSchema = new Schema({
  workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  workspaceName: { type: String, required: true },
  runNumber: { type: Number, required: true },
  status: { type: String, enum: ["planned", "applied", "discarded", "canceled"], default: "planned" },
  message: { type: String, default: "Local simulation plan" },
  initiator: { type: String, default: "workspace-admin" },
  source: { type: String, default: "UI" },
  changes: { type: [changeSchema], default: [] },
  planOutput: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null },
}, { timestamps: true });
runSchema.index({ workspaceId: 1, runNumber: -1 }, { unique: true });

const resourceSchema = new Schema({
  workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  workspaceName: { type: String, required: true },
  address: { type: String, required: true },
  type: { type: String, required: true },
  name: { type: String, required: true },
  provider: { type: String, default: "simulation.local" },
  status: { type: String, enum: ["managed", "tainted"], default: "managed" },
  attributes: { type: Schema.Types.Mixed, default: {} },
  lastChangedAt: { type: Date, default: Date.now },
}, { timestamps: true });
resourceSchema.index({ workspaceId: 1, address: 1 }, { unique: true });

const auditSchema = new Schema({
  action: { type: String, required: true },
  actor: { type: String, default: "workspace-admin" },
  resourceType: { type: String, required: true },
  resourceId: { type: String, default: "" },
  details: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
}, { timestamps: false });

const organizationSchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
}, { timestamps: true });
const projectSchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  orgSlug: { type: String, required: true },
  description: { type: String, default: "" },
}, { timestamps: true });

export type WorkspaceRecord = InferSchemaType<typeof workspaceSchema>;
export type RunRecord = InferSchemaType<typeof runSchema>;
export type ResourceRecord = InferSchemaType<typeof resourceSchema>;
export const Workspace = mongoose.models.Workspace || mongoose.model("Workspace", workspaceSchema);
export const Run = mongoose.models.Run || mongoose.model("Run", runSchema);
export const Resource = mongoose.models.Resource || mongoose.model("Resource", resourceSchema);
export const AuditEvent = mongoose.models.AuditEvent || mongoose.model("AuditEvent", auditSchema);
export const Organization = mongoose.models.Organization || mongoose.model("Organization", organizationSchema);
export const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
