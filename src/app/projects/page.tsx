"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/types";
import { Badge, Loading, Notice, PageHeading } from "@/components/Shared";

type Project = { _id: string; name: string; slug: string; description: string; orgSlug: string; workspaceCount: number };
export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { api<Project[]>("/api/projects").then(setProjects).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  return <><PageHeading eyebrow="Governance" title="Projects" description="Group workspaces by engineering ownership and environment."><button className="btn" title="Projects are seeded demo records">＋ New project</button></PageHeading><Notice/>{error && <div className="callout">{error}</div>}<div className="grid grid-2">{projects.map((project) => <section className="card" key={project._id}><div className="card-head"><div style={{ display: "flex", alignItems: "center", gap: 11 }}><span className="brand-mark" style={{ color: "#5c409c", background: "#f0ebfb" }}>◈</span><div><h2>{project.name}</h2><div className="sub-cell">{project.slug}</div></div></div><Badge tone="blue">{project.workspaceCount} workspaces</Badge></div><div className="card-body"><div className="sub-cell">{project.description || "Shared workspace group"}</div><div style={{ marginTop: 15 }}><Link href="/workspaces" className="btn btn-small">Browse workspaces →</Link></div></div></section>)}</div>{loading && <Loading/>}{!loading && !projects.length && <div className="card"><div className="empty"><strong>No projects yet</strong>Run npm run seed to create demo projects.</div></div>}<div className="callout" style={{ marginTop: 16 }}>Project management actions are intentionally read-only in this reference; projects are safe seeded demonstration records.</div></>;
}
