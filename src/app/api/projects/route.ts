import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Project, Workspace } from "@/lib/models";
import { apiError } from "@/lib/http";

export async function GET() { try { await connectDB(); const projects = await Project.find({}).sort({ name: 1 }).lean(); const workspaces = await Workspace.find({}).select("projectName").lean(); const result = projects.map((project) => ({ ...project, _id: String(project._id), workspaceCount: workspaces.filter((workspace) => workspace.projectName === project.name).length })); return NextResponse.json(result); } catch (error) { return apiError(error); } }
