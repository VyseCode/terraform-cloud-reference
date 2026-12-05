"use client";

import { useEffect, useState } from "react";
import { api, dateLabel, type AuditEvent } from "@/lib/types";
import { EmptyState, Loading, Notice, PageHeading } from "@/components/Shared";

export default function AuditPage() {
  const [rows, setRows] = useState<AuditEvent[]>([]); const [query, setQuery] = useState(""); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { let active = true; const timeout = window.setTimeout(() => { api<AuditEvent[]>("/api/audit" + (query ? "?q=" + encodeURIComponent(query) : "")).then((data) => { if (active) setRows(data); }).catch((e) => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); }); }, 140); return () => { active = false; window.clearTimeout(timeout); }; }, [query]);
  return <><PageHeading eyebrow="Organization" title="Audit log" description="Trace local workspace, run, and policy actions."/><Notice/>{error && <div className="callout">{error}</div>}<div className="toolbar"><input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search actions, resources…" aria-label="Search audit log"/><span className="sub-cell">Latest 100 events</span></div><section className="card"><div className="table-wrap"><table><thead><tr><th>Action</th><th>Actor</th><th>Resource</th><th>Details</th><th>Timestamp</th></tr></thead><tbody>{rows.map((row) => <tr key={row._id}><td><span className="pill mono">{row.action}</span></td><td>{row.actor}</td><td>{row.resourceType}<div className="resource-id">{row.resourceId.slice(-12)}</div></td><td>{row.details}</td><td>{dateLabel(row.createdAt)}</td></tr>)}</tbody></table>{loading && <Loading label="Loading audit events…"/>}{!loading && !rows.length && <EmptyState title="No audit events found">Create a simulated plan or edit a workspace to generate local events.</EmptyState>}</div></section></>;
}
