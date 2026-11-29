import Link from "next/link";
import { useState } from "react";
import {
  Activity, AlertTriangle, CalendarDays, ChevronRight, CircleCheck, CircleDashed, ClipboardCheck, Clock3, Crosshair,
  FileText, Flag, Layers3, ListTodo, Plug, Radar, Radio, Target, UsersRound, Wallet,
} from "lucide-react";
import { dailyPriorities, dateLabel, dubaiDay, type Entry, type WorkspaceData } from "@/lib/model";

export function Pill({ children, tone = "" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function Status({ value }: { value: string }) {
  const tone = ["In progress", "Completed", "Approved", "Available", "Connected", "Cleared", "Contacted"].includes(value) ? "green"
    : ["Blocked", "Rejected", "Do not contact"].includes(value) ? "red"
      : ["Pending", "Awaiting approval", "Awaiting PDF", "Unverified prospect"].includes(value) ? "gold" : "";
  return <Pill tone={tone}><span className="pill-dot" />{value}</Pill>;
}

export function Empty({ text }: { text: string }) {
  return <div className="empty"><CircleDashed size={21} /><p>{text}</p></div>;
}

export function Topline({ eyebrow, title, description, children }: {
  eyebrow: string; title: string; description: string; children?: React.ReactNode;
}) {
  return <div className="topline"><div><div className="eyebrow"><span />{eyebrow}</div>
    <h1>{title}</h1><p>{description}</p></div>{children && <div className="page-actions">{children}</div>}</div>;
}

const highlightedMetrics = [
  ["Monthly active players", UsersRound, "Verified player activity"], ["Round finishes", Flag, "Server-confirmed"],
  ["D7 retention", Activity, "Verified player cohorts"], ["Marketing spend", Wallet, "Approved expense ledger"],
] as const;
const secondaryMetrics = ["Weekly active players", "Daily active players", "Qualified visits", "First-round starts", "Second-round rate",
  "D1 retention", "D30 retention", "Average queue time", "Empty-room rate", "Event attendance", "Budget remaining",
  "Cost per verified finisher", "Cost per incremental returner"];

export function MetricGrid({ full = false }: { full?: boolean }) {
  return <><div className="metrics-grid">{highlightedMetrics.map(([label, Icon, detail]) =>
    <article className="metric card" key={label}><div className="metric-title"><Icon size={16} />{label}</div>
      <div className="metric-value">—</div><div className="metric-detail"><span className="muted-dot" />{detail}<span className="sr-only"> unavailable</span></div></article>)}</div>
    {full && <section className="card section-card"><div className="section-head"><h2>Metric availability</h2></div>
      {secondaryMetrics.map(label => <div className="simple-row" key={label}><span>{label}</span><Pill>Unavailable</Pill></div>)}
    </section>}</>;
}

function StrategicTarget() {
  return <section className="target-card">
    <div className="target-content">
      <div className="target-label"><Target size={14} /> STRATEGIC TARGET</div>
      <div className="target-number">1,000,000</div>
      <h2>Verified monthly active players</h2>
      <p>Measure growth against the strategic player target once verified game activity is available.</p>
      <div className="target-status"><span className="muted-dot" /> Awaiting authoritative game data</div>
    </div>
    <div className="target-visual" aria-hidden="true">
      <div className="orbit-cross axis-x" /><div className="orbit-cross axis-y" />
      <div className="orbit orbit-outer" /><div className="orbit orbit-mid" /><div className="orbit orbit-inner" />
      <div className="orbit-sweep" /><span className="orbit-point point-a" /><span className="orbit-point point-b" />
      <div className="orbit-center"><Crosshair size={38} strokeWidth={1.15} /></div>
    </div>
  </section>;
}

export function TaskRows({ items, open, complete }: { items: Entry[]; open: (entry: Entry) => void; complete?: (entry: Entry) => void }) {
  if (!items.length) return <Empty text="There are no tasks in this view." />;
  const today = dubaiDay();
  return <div className="task-list">{items.map(item => <div className="task-row" key={item.id}>
    {complete ? <button type="button" className={`task-check ${item.status === "Completed" ? "checked" : ""}`}
      title={item.status === "Completed" ? "Reopen task" : "Complete task"} aria-label={`${item.status === "Completed" ? "Reopen" : "Complete"} ${item.title}`}
      onClick={() => complete(item)}>{item.status === "Completed" && <CircleCheck size={18} />}</button> : <ListTodo size={16} className="soft" />}
    <button type="button" className="row-title" onClick={() => open(item)}><strong>{item.title}</strong>
      <small>{item.owner || "Unassigned"}{item.effort_minutes ? ` · ${item.effort_minutes} min` : ""}</small></button>
    <div className="task-due">{item.due_on === today ? "Today" : dateLabel(item.due_on)}</div>
    <Pill tone={item.priority === "High" || item.priority === "Critical" ? "gold" : ""}>{item.priority}</Pill>
  </div>)}</div>;
}

export function Dashboard({ data, entries, open, complete, create }: {
  data: WorkspaceData; entries: Entry[]; open: (entry: Entry) => void; complete?: (entry: Entry) => void; create?: () => void;
}) {
  const priorities = dailyPriorities(entries);
  const missions = entries.filter(item => item.kind === "mission" && item.status !== "Completed");
  const pending = entries.filter(item => item.approval === "Pending").length;
  const blocked = entries.filter(item => item.status === "Blocked").length;
  const today = dateLabel(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" });
  const [executive, setExecutive] = useState(false);
  return <>
    <Topline eyebrow="Executive overview" title="Command Center" description="Riskit Royale’s workspace for growth strategy and daily execution.">
      <span className="date-chip"><CalendarDays size={14} /> <span>{today}</span></span>
      <button type="button" className="button executive-button" aria-pressed={executive} onClick={() => setExecutive(!executive)}><Layers3 size={15} /> {executive ? "Operations view" : "Executive view"}</button>
    </Topline>
    {data.error && <div className="notice bad" role="alert">{data.error}</div>}
    <StrategicTarget />
    <MetricGrid />
    {!executive && <div className="main-panels">
      <section className="card section-card"><div className="section-head"><div className="section-title"><Crosshair size={17} /><h2>Today’s priorities</h2></div>
        <Link href="/focus" className="text-link">Focus mode <ChevronRight size={14} /></Link></div>
        <TaskRows items={priorities} open={open} complete={complete} />
        {create && <div className="section-foot"><button type="button" className="text-button" onClick={create}>+ Quick capture</button></div>}
      </section>
      <section className="card section-card"><div className="section-head"><div className="section-title"><Target size={17} /><h2>Active missions</h2></div>
        <Link href="/strategy/missions" className="text-link">All missions <ChevronRight size={14} /></Link></div>
        {missions.length ? missions.slice(0, 4).map(item => <button className="mission-row" type="button" key={item.id} onClick={() => open(item)}>
          <span className={`mission-icon ${item.status === "Blocked" ? "red-text" : ""}`}><Flag size={16} /></span>
          <span className="mission-copy"><strong>{item.title}</strong><small>{item.owner || "Unassigned"} · {dateLabel(item.due_on)}</small></span>
          <Status value={item.status} />
        </button>) : <Empty text="Create a mission to start tracking the roadmap." />}
      </section>
    </div>}
    <div className="dashboard-summary">
      <Link href="/operations/approvals" className="card summary-card"><ClipboardCheck size={16} /><span>{pending} pending {pending === 1 ? "approval" : "approvals"}</span><ChevronRight size={13} /></Link>
      <Link href="/daily-briefing" className="card summary-card"><AlertTriangle size={16} /><span>{blocked} blocked {blocked === 1 ? "record" : "records"}</span><ChevronRight size={13} /></Link>
      <Link href="/settings/integrations" className="card summary-card"><Plug size={16} /><span>Game data pending</span><ChevronRight size={13} /></Link>
    </div>
  </>;
}


export function IntelligencePanel({ data, path, entries, selected }: {
  data: WorkspaceData; path: string; entries: Entry[]; selected?: Entry;
}) {
  const blocked = entries.filter(item => item.status === "Blocked");
  const pending = entries.filter(item => item.approval === "Pending");
  const dependency = entries.find(item => item.id === selected?.dependency_id);
  const selectedMission = entries.find(item => item.id === selected?.mission_id);
  const context = selected ? { title: selected.title, rows: [
    ["Owner", selected.owner || "Unassigned"], ["Dependency", dependency?.title ?? "None"],
    ["Mission", selectedMission?.title ?? "None"], ["Agent", selected.agent || "Unassigned"], ["Approval", selected.approval],
  ] } : path.startsWith("/crm") ? { title: "Shortlist scope", rows: [
    ["Prospects", String(data.prospects.length)], ["Verification", "Awaiting source reconciliation"], ["Outreach", "Requires human approval"],
  ] } : path.startsWith("/agents") ? { title: "Execution state", rows: [
    ["Provider", "Awaiting configuration"], ["Mode", "Registry only"], ["External actions", "Disabled"],
  ] } : null;
  return <aside className="insights" aria-label="Contextual intelligence">
    <div className="insights-header"><span className="radar-icon"><Radar size={17} /></span><div><h2>Intelligence</h2><p>Workspace context</p></div></div>
    {context ? <section className="context-card card"><h3>{context.title}</h3>{context.rows.map(([title,value]) =>
      <div className="context-row" key={title}><span>{title}</span><strong>{value}</strong></div>)}</section> :
      <section className="context-card card"><div className="context-card-title"><AlertTriangle size={16} /><h3>Needs attention</h3></div>
        <Link href="/settings/integrations" className="signal"><span className="signal-dot gold-dot" /><span><strong>Game data disconnected</strong><small>Verified gameplay metrics are unavailable.</small></span><ChevronRight size={14} /></Link>
        <Link href="/intelligence/sources" className="signal"><span className="signal-dot" /><span><strong>Strategy PDFs pending</strong><small>Reconcile the brief against the originals.</small></span><ChevronRight size={14} /></Link>
        {blocked[0] && <Link href="/daily-briefing" className="signal"><span className="signal-dot red-dot" /><span><strong>{blocked[0].title}</strong><small>{blocked.length} blocked {blocked.length === 1 ? "record" : "records"}</small></span><ChevronRight size={14} /></Link>}
      </section>}
    <section className="side-section"><div className="side-head"><h3>Approvals</h3><Pill tone={pending.length ? "gold" : ""}>{pending.length} pending</Pill></div>
      <Link href="/operations/approvals" className="card side-item"><Clock3 size={16} />
        <span><strong>{pending[0]?.title || "No pending approvals"}</strong><small>{pending[0]?.owner || "Approval queue"}</small></span><ChevronRight size={14} /></Link></section>
    <section className="side-section"><div className="side-head"><h3>Data readiness</h3></div>
      <div className="card readiness">
        <div><Radio size={15} /><span>Game telemetry</span><Pill>Unavailable</Pill></div>
        <div><FileText size={15} /><span>Original sources</span><Pill tone="gold">Pending</Pill></div>
        <div><Plug size={15} /><span>AI gateway</span><Pill>Unconfigured</Pill></div>
      </div>
    </section>
    {data.demo && <p className="side-foot">Development fixtures are enabled.</p>}
  </aside>;
}
