import Link from "next/link";
import { CalendarDays, Check, ChevronRight, Clock3, Crosshair, Flag, List, Plus, Search, Target } from "lucide-react";
import { useState } from "react";
import { sourceCatalog } from "@/lib/catalog";
import { dailyPriorities, dateLabel, dubaiDay, hasOpenDependency, opportunityScore, stages, type Entry, type Kind, type Milestone } from "@/lib/model";
import { Empty, Pill, Status, TaskRows, Topline } from "./dashboard";

type Controls = { entries: Entry[]; open: (entry: Entry) => void; create: (kind: Kind) => void; complete?: (entry: Entry) => void; writable: (kind: Kind) => boolean };
const titles = { mission: "Missions", task: "Task Management", opportunity: "Market Maze", decision: "Decision records", note: "Notes" };
const singular = { mission: "mission", task: "task", opportunity: "opportunity", decision: "decision", note: "note" };

export function NewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="button primary" onClick={onClick}><Plus size={16} />{label}</button>;
}

export function Records({ kind, entries, open, create, complete, writable }: Controls & { kind: Kind }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState("List");
  const records = entries.filter(item => item.kind === kind && (!status || status === item.status) &&
    `${item.title} ${item.owner} ${item.summary}`.toLowerCase().includes(query.trim().toLowerCase()));
  const orderByDate = [...records].sort((a, b) => (a.due_on || "9999").localeCompare(b.due_on || "9999"));
  const groupedDates = [...new Set(orderByDate.map(item => item.due_on))];
  const descriptions = {
    mission: "Track owners, dependencies, budgets and delivery against the strategy.",
    task: "Manage the operational backlog, due dates and completed work.",
    opportunity: "Evaluate evidence, score hypotheses and track experiments through review.",
    decision: "Capture rationale, evidence and strategy changes.",
    note: "Review captured ideas and notes.",
  };
  return <><Topline eyebrow={kind === "task" ? "Operations" : "Growth strategy"} title={titles[kind]} description={descriptions[kind]}>
    {writable(kind) && <NewButton label={`New ${singular[kind]}`} onClick={() => create(kind)} />}
  </Topline>
    <div className="toolbar card"><label className="search-input"><Search size={16} /><input aria-label={`Search ${titles[kind]}`} placeholder="Search records…" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>
        {stages[kind].map(stage => <option key={stage}>{stage}</option>)}</select>
      {kind === "mission" && <div className="segmented" aria-label="Mission view">{["List", "Board", "Timeline", "Calendar", "Dependencies"].map(name =>
        <button type="button" aria-pressed={view === name} key={name} onClick={() => setView(name)}>{name}</button>)}</div>}
    </div>
    {kind === "opportunity" && <div className="notice"><Target size={16} /> Running experiments require approval and compliance clearance.</div>}
    {view === "Board" ? <div className="board">{stages[kind].map(stage =>
      <section className="card board-column" key={stage}><h2>{stage}</h2>
        {records.filter(item => item.status === stage).map(item => <button className="board-item" key={item.id} onClick={() => open(item)}>
          <strong>{item.title}</strong><small>{item.owner || "Unassigned"} · {dateLabel(item.due_on)}</small></button>)}</section>)}</div> :
      view === "Dependencies" ? <section className="card section-card"><div className="section-head"><h2>Mission dependencies</h2></div>
        {records.length ? records.map(item => <button className="simple-row full-row" onClick={() => open(item)} key={item.id}><strong>{item.title}</strong>
          <span>{entries.find(entry => entry.id === item.dependency_id)?.title || "No dependency"}</span></button>) : <Empty text="No mission dependencies to show." />}</section> :
      view === "Calendar" && records.length ? <section className="calendar-grid">{groupedDates.map(date => <div className="card calendar-day" key={date}><h2><CalendarDays size={15} />{dateLabel(date)}</h2>
        {orderByDate.filter(item => item.due_on === date).map(item => <button className="board-item" key={item.id} onClick={() => open(item)}>{item.title}</button>)}</div>)}</section> :
      <section className="card section-card"><div className="section-head"><div className="section-title"><List size={16} /><h2>{view === "Timeline" ? "Mission timeline" : titles[kind]}</h2></div><Pill>{records.length} records</Pill></div>
        {!records.length ? <Empty text="No records match this view." /> : kind === "task" ? <TaskRows items={records} open={open} complete={complete} /> :
          <div className="table-scroll"><table><thead><tr><th>Name</th><th>Owner</th><th>Status</th><th>{kind === "opportunity" ? "Score" : "Due date"}</th></tr></thead>
            <tbody>{(view === "Timeline" ? orderByDate : records).map(item => <tr key={item.id}>
              <td><button className="table-link" type="button" onClick={() => open(item)}>{item.title}</button>
                {!!item.summary && <small className="table-description">{item.summary}</small>}</td><td>{item.owner || "Unassigned"}</td>
              <td><Status value={item.status} /></td><td className="mono">{kind === "opportunity" ? `${opportunityScore(item.scores)}/100` : dateLabel(item.due_on)}</td>
            </tr>)}</tbody></table></div>}
      </section>}
  </>;
}

export function ExecutionView({ entries, open, create, complete, writable, focus }: Controls & { focus?: boolean }) {
  const [index, setIndex] = useState(0);
  const today = dubaiDay();
  const current = dailyPriorities(entries, today);
  const blocked = entries.filter(item => item.kind === "task" && item.status !== "Completed" &&
    (item.status === "Blocked" || hasOpenDependency(item, entries)));
  const pending = entries.filter(item => item.approval === "Pending");
  const completed = entries.filter(item => item.kind === "task" && item.status === "Completed");
  const later = entries.filter(item => item.kind === "task" && !current.includes(item) && !blocked.includes(item) &&
    !pending.includes(item) && !completed.includes(item) && item.approval !== "Rejected");
  const notes = entries.filter(item => item.kind === "note" && item.status === "Inbox");
  const next = current[index % (current.length || 1)];
  return <><Topline eyebrow="Daily execution" title={focus ? "Focus Mode" : "Daily Briefing"}
    description={focus ? "Work through the next actionable task and capture anything that can wait." : "Review priorities, dependencies, approvals and completed work for the Dubai workday."}>
    {writable("note") && <NewButton label="Capture note" onClick={() => create("note")} />}
  </Topline>
    {focus && <section className="focus-hero card"><div className="target-label"><Crosshair size={14} /> CURRENT TASK</div>
      {next ? <><h2>{next.title}</h2><p>{next.summary || entries.find(entry => entry.id === next.mission_id)?.title || "Unassigned mission"}</p>
        <div className="focus-meta"><Pill tone="gold">{next.priority}</Pill><span><Clock3 size={14} />{next.effort_minutes ? `${next.effort_minutes} min` : "Effort unestimated"}</span>
          <span><CalendarDays size={14} />{next.due_on === today ? "Today" : dateLabel(next.due_on)}</span></div>
        <div className="page-actions">{complete && <button className="button primary" onClick={() => complete(next)}><Check size={16} /> Complete task</button>}
          <button className="button" onClick={() => open(next)}>Open task</button>{current.length > 1 && <button className="button ghost" onClick={() => setIndex(index + 1)}>Next priority</button>}</div>
      </> : <Empty text="There are no actionable priorities." />}
    </section>}
    <div className="stack-grid">
      <section className="card section-card"><div className="section-head"><h2>Top priorities</h2><Pill>{current.length}</Pill></div><TaskRows items={current} open={open} complete={complete} /></section>
      <section className="card section-card"><div className="section-head"><h2>Blocked tasks</h2><Pill tone="red">{blocked.length}</Pill></div><TaskRows items={blocked} open={open} /></section>
      <section className="card section-card"><div className="section-head"><h2>Awaiting approval</h2><Pill tone="gold">{pending.length}</Pill></div>
        {pending.length ? pending.map(item => <button className="simple-row full-row" key={item.id} onClick={() => open(item)}><strong>{item.title}</strong><Status value="Pending" /></button>) : <Empty text="No approvals pending." />}</section>
      <section className="card section-card"><div className="section-head"><h2>Can wait</h2><Pill>{later.length}</Pill></div><TaskRows items={later} open={open} complete={complete} /></section>
      <section className="card section-card"><div className="section-head"><h2>Completed work</h2><Pill>{completed.length}</Pill></div><TaskRows items={completed} open={open} complete={complete} /></section>
      <section className="card section-card"><div className="section-head"><h2>Capture inbox</h2><Pill>{notes.length}</Pill></div>
        {notes.length ? notes.map(note => <button className="simple-row full-row" key={note.id} onClick={() => open(note)}><strong>{note.title}</strong><ChevronRight size={14} /></button>) : <Empty text="Captured notes will appear here." />}
      </section>
    </div>
  </>;
}

export function Roadmap({ milestones }: { milestones: Milestone[] }) {
  const [phase, setPhase] = useState("14 days");
  const records = milestones.filter(item => item.horizon === Number.parseInt(phase));
  return <><Topline eyebrow="Growth strategy" title="Strategy Roadmap" description="Track launch sequencing, long-term objectives and original source availability.">
    <Link href="/intelligence/sources" className="button">Source library</Link>
  </Topline>
    <section className="focus-hero card"><div className="target-label"><Target size={14} /> STRATEGIC OBJECTIVE</div>
      <h2>1,000,000 verified monthly active players</h2><p>Long-term target from the project brief. Current player activity is unavailable.</p></section>
    <div className="segmented standalone" aria-label="Roadmap horizon">{["14 days", "30 days", "60 days", "90 days"].map(name =>
      <button key={name} type="button" aria-pressed={phase === name} onClick={() => setPhase(name)}>{name}</button>)}</div>
    <section className="card section-card"><div className="section-head"><div className="section-title"><Flag size={16} /><h2>{phase === "14 days" ? "Launch sprint" : `${phase.replace(" days", "")}-day roadmap`}</h2></div>
      <Pill tone="gold">{phase === "14 days" ? "Provisional · brief §18" : "Awaiting PDF"}</Pill></div>
      {records.length ? records.map(item => <div className="simple-row sprint-row" key={item.id}><span className="sprint-day">Day {String(item.day).padStart(2, "0")}</span><strong>{item.title}</strong></div>) :
        <Empty text={`Awaiting the ${sourceCatalog[1].title} and ${sourceCatalog[2].title} for the original roadmap.`} />}</section>
  </>;
}
