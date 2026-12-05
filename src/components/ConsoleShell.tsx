"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { label: "WORKSPACES", links: [["◫", "Overview", "/"], ["▦", "Workspaces", "/workspaces"]] },
  { label: "ACTIVITY", links: [["⇄", "Run queue", "/runs"]] },
  { label: "GOVERNANCE", links: [["◈", "Projects", "/projects"], ["✓", "Policies", "/policies"], ["◷", "Audit log", "/audit"]] },
  { label: "ORGANIZATION", links: [["⚙", "Settings", "/organization"]] },
] as const;

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brand-mark">T</span><span>terraform<span style={{ color: "#a893df" }}>cloud</span></span></Link>
      <button className="org-switch"><small>Organization</small><strong>Acme Platform <span>⌄</span></strong></button>
      {sections.map((section) => <div className="nav-group" key={section.label}><div className="nav-label">{section.label}</div>{section.links.map(([icon, label, href]) => { const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"); return <Link key={href} href={href} className={"nav-link" + (active ? " active" : "")}><span className="nav-icon">{icon}</span>{label}{href === "/runs" && <span style={{ marginLeft: "auto", fontSize: 10, color: "#bbadd7" }}>1</span>}</Link>; })}</div>)}
      <div className="sidebar-bottom">Terraform Cloud Reference<br/><span style={{ color: "#8e8996" }}>Local simulation · v1.0</span></div>
    </aside>
    <div className="main-column"><header className="topbar"><div className="crumb">Acme Platform <span style={{ color: "#a5a9b3" }}> / </span> <b style={{ color: "#454c5a", fontWeight: 600 }}>Terraform Cloud</b></div><div className="top-actions"><span>⌕</span><span>Help</span><span>◉</span><span className="avatar">AP</span></div></header><main className="content">{children}</main></div>
  </div>;
}
