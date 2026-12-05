"use client";

import { useState } from "react";

export function Notice() { return <div className="notice"><strong>Local simulation only</strong><span>Plans and approvals update demonstration data in this app. No Terraform CLI, providers, cloud accounts, credentials, or infrastructure are contacted.</span></div>; }
export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: string }) { return <span className={"badge badge-" + tone}>{children}</span>; }
export function StatusBadge({ status }: { status: string }) { const tones: Record<string, string> = { applied: "green", passed: "green", planned: "purple", advisory: "amber", failed: "red", discarded: "gray", canceled: "gray", managed: "blue", running: "blue" }; const labels: Record<string, string> = { applied: "approved · simulated", planned: "plan pending", discarded: "rejected", canceled: "canceled", passed: "passed", advisory: "advisory", failed: "failed" }; return <Badge tone={tones[status] ?? "gray"}>{labels[status] ?? status}</Badge>; }
export function Loading({ label = "Loading workspace data…" }: { label?: string }) { return <div className="loading">{label}</div>; }
export function ErrorMessage({ message }: { message: string }) { return <div className="callout" style={{ borderColor: "#c34747", background: "#fff6f6", color: "#9e3939" }}>{message}</div>; }
export function useToast() { const [toast, setToast] = useState(""); const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2800); }; return { notify, toast: toast ? <div className="toast" role="status">{toast}</div> : null }; }
export function PageHeading({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: React.ReactNode }) { return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{children && <div className="actions">{children}</div>}</div>; }
export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) { return <div className="empty"><strong>{title}</strong>{children}</div>; }
