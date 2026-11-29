import { useState } from "react";
import Link from "next/link";
import { Activity, Bot, ChevronRight, ClipboardCheck, FileText, LockKeyhole, Plug, Search, ShieldCheck } from "lucide-react";
import { agentCatalog, providerCatalog } from "@/lib/catalog";
import { integrationSetup } from "@/lib/integration-setup";
import { hasPermission, type Entry, type Integration, type Prospect, type WorkspaceData } from "@/lib/model";
import { Dialog } from "@/components/dialog";
import { Empty, MetricGrid, Pill, Status, Topline } from "./dashboard";
import { Records } from "./execution";
import { OutreachPanel, type UpdateOutreach } from "./outreach-panel";
import type { OutreachRecord } from "@/lib/outreach";
import type { Role } from "@/lib/model";

type Result = { error?: string };
export function Prospects({ data, changeNote, updateOutreach }: { data: WorkspaceData; changeNote: (key: string, note: string) => Promise<Result>; updateOutreach: UpdateOutreach }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [category, setCategory] = useState("");
  const [active, setActive] = useState<Prospect>();
  const languages = [...new Set(data.prospects.map(item => item.language).filter(Boolean))].sort();
  const filtered = data.prospects.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!language || item.language === language) && (!category || item.categories.includes(category)));
  return <><Topline eyebrow="Relationships" title="Prospect CRM" description="Review the creator, media and advertising shortlist from the project brief." />
    <div className="notice"><FileText size={16} /> Source verification is pending receipt of both original PDFs.</div>
    <div className="toolbar card"><label className="search-input"><Search size={17} /><input aria-label="Search prospects" placeholder="Search prospects…" value={query}
      onChange={event => setQuery(event.target.value)} /></label>
      <select value={language} aria-label="Filter by language" onChange={event => setLanguage(event.target.value)}><option value="">All languages</option>
        {languages.map(item => <option key={item}>{item}</option>)}</select>
      <select value={category} aria-label="Filter by category" onChange={event => setCategory(event.target.value)}><option value="">All categories</option>
        <option>Creator shortlist</option><option>Media and advertising</option></select></div>
    <section className="card section-card"><div className="section-head"><h2>Brief shortlist</h2><Pill>{filtered.length} prospects</Pill></div>
      {filtered.length ? <div className="table-scroll"><table><thead><tr><th>Prospect</th><th>Category</th><th>Language</th><th>Verification</th></tr></thead>
        <tbody>{filtered.map(item => <tr key={item.key}><td><button type="button" className="table-link" onClick={() => setActive(item)}>{item.name}</button></td>
          <td>{item.categories.join(" · ")}</td><td>{item.language ?? "Unspecified"}</td><td><Status value={item.verification} /></td></tr>)}</tbody></table></div> :
        <Empty text="No shortlist records match your filters." />}
    </section>
    {active && <ProspectDetail key={active.key} prospect={active} role={data.current.role}
      outreach={data.outreach.find(item => item.key === active.key)} updateOutreach={updateOutreach}
      close={() => setActive(undefined)} save={changeNote} />}
  </>;
}

function ProspectDetail({ prospect, role, close, save, outreach, updateOutreach }: {
  prospect: Prospect; role: Role; close: () => void; save: (key: string, note: string) => Promise<Result>;
  outreach?: OutreachRecord; updateOutreach: UpdateOutreach;
}) {
  const canEdit = hasPermission(role, "prospect");
  const [showOutreach, setShowOutreach] = useState(false);
  const [note, setNote] = useState(prospect.notes);
  const [state, setState] = useState({ pending: false, error: "" });
  return <Dialog title={prospect.name} close={close}>
    {canEdit && <div className="segmented outreach-tabs" aria-label="Prospect view">
      <button type="button" aria-pressed={!showOutreach} onClick={() => setShowOutreach(false)}>Overview</button>
      <button type="button" aria-pressed={showOutreach} onClick={() => setShowOutreach(true)}>Contact prospect</button>
    </div>}
    {showOutreach ? <OutreachPanel prospect={prospect.key} initial={outreach} role={role} update={updateOutreach} /> : <>
    <Status value={prospect.verification} />
    <div className="detail-list"><div><span>Language</span><strong>{prospect.language || "Unspecified"}</strong></div>
      <div><span>Categories</span><strong>{prospect.categories.join(" · ")}</strong></div>
      <div><span>Relationship status</span><strong>Unverified prospect</strong></div>
      <div><span>Outreach</span><strong>{outreach?.status ?? (canEdit ? "No draft" : "Restricted")}</strong></div></div>
    <h3>Source references</h3><ul className="reference-list">{prospect.references.map(reference => <li key={reference}>{reference}</li>)}</ul>
    <form className="form-stack" onSubmit={async event => {
      event.preventDefault();
      setState({ pending: true, error: "" });
      try {
        const result = await save(prospect.key, note);
        if (result.error) setState({ pending: false, error: result.error });
        else close();
      } catch {
        setState({ pending: false, error: "The note could not be saved." });
      }
    }}><label>Internal notes<textarea rows={4} maxLength={4000} value={note} readOnly={!canEdit} onChange={event => setNote(event.target.value)} /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {canEdit && <button className="button primary" disabled={state.pending}>{state.pending ? "Saving…" : "Save note"}</button>}</form></>}
  </Dialog>;
}

export function Integrations({ data, preferences, setPreference }: {
  data: WorkspaceData; preferences: Integration[]; setPreference: (provider: string, enabled: boolean) => Promise<Result>;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<typeof providerCatalog[number]>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const canEdit = hasPermission(data.current.role, "integration");
  const prefers = (provider: string) => Boolean(preferences.find(item => item.provider === provider)?.enabled);
  const filtered = providerCatalog.filter(item => item.slice(0, 2).join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const setup = active ? integrationSetup[active[0]] : undefined;
  const status = (provider: string) => provider === "Supabase" && !data.demo ? "Connected" : "Not configured";
  return <><Topline eyebrow="System" title="Integrations" description="Review connection requirements and record which integrations the workspace wants to enable." />
    <div className="toolbar card"><label className="search-input"><Search size={17} /><input aria-label="Search integrations" placeholder="Search providers…" value={query} onChange={event => setQuery(event.target.value)} /></label></div>
    <div className="registry-grid">{filtered.map(([name, group, method, details], index) => <article className="card registry-card" key={name}>
      <div className="registry-head"><span className="registry-icon"><Plug size={18} /></span><Status value={status(name)} /></div>
      <h2>{name}</h2><small>{group} · {method}</small><p>{details}</p>
      <button className="text-button" onClick={() => { setError(""); setActive(filtered[index]); }}>{prefers(name) ? "Configuration requested" : "View configuration"} <ChevronRight size={14} /></button>
    </article>)}</div>
    {!filtered.length && <Empty text="No providers match this search." />}
    {active && <Dialog title={active[0]} close={() => setActive(undefined)}>
      <Status value={status(active[0])} /><div className="detail-list"><div><span>Authentication</span><strong>{active[2]}</strong></div>
        <div><span>Intended capability</span><strong>{active[3]}</strong></div>
        <div><span>Last successful sync</span><strong>Unavailable</strong></div><div><span>API usage</span><strong>Unavailable</strong></div></div>
      {setup && <section className="integration-setup"><h3>Connection steps</h3>
        <ol>{setup.steps.map(step => <li key={step}>{step}</li>)}</ol>
        {setup.docs && <a className="text-link" href={setup.docs} target="_blank" rel="noopener noreferrer">Provider documentation</a>}
      </section>}
      {active[0] === "Supabase" ? <p className="dialog-copy">Supabase connection settings are managed through server environment variables.</p> :
        <><p className="dialog-copy">Record a configuration request. This provider awaits a supported server adapter and credentials.</p>
          {canEdit && <button className="button primary" disabled={pending} onClick={async () => {
            setPending(true);
            setError("");
            try {
              const result = await setPreference(active[0], !prefers(active[0]));
              if (!result.error) setActive(undefined);
              else setError(result.error);
            } catch {
              setError("The preference could not be saved.");
            } finally {
              setPending(false);
            }
          }}>{pending ? "Saving…" : prefers(active[0]) ? "Withdraw request" : "Request configuration"}</button>}</>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </Dialog>}
  </>;
}

export function Workforce({ pathname, entries, open }: { pathname: string; entries: Entry[]; open: (entry: Entry) => void }) {
  const selected = agentCatalog.find(([name]) => pathname.endsWith("/" + name.toLowerCase()));
  if (selected) {
    const related = entries.filter(item => item.agent === selected[0]);
    return <><Topline eyebrow="AI workforce" title={selected[0]} description={selected[2]}><Link className="button" href="/agents">All agents</Link></Topline>
      <section className="card section-card"><div className="section-head"><h2>Agent configuration</h2><Pill tone="gold">Provider pending</Pill></div>
        <div className="simple-row"><span>Role</span><strong>{selected[1]}</strong></div>
        <div className="simple-row"><span>Autonomy</span><strong>Registry only</strong></div>
        <div className="simple-row"><span>Model</span><strong>Unconfigured</strong></div>
        <div className="simple-row"><span>Execution history</span><strong>Unavailable</strong></div>
      </section>
      <section className="card section-card"><div className="section-head"><h2>Related work</h2><Pill>{related.length}</Pill></div>
        {related.length ? related.map(item => <button className="simple-row full-row" key={item.id} onClick={() => open(item)}><strong>{item.title}</strong><Status value={item.status} /></button>) :
          <Empty text="No tasks or missions are assigned to this agent." />}</section></>;
  }
  return <><Topline eyebrow="Intelligence" title="AI Workforce" description="Review ROYAL and its specialist roles, responsibilities and assigned work.">
    <Link className="button" href="/settings/integrations">Provider configuration</Link></Topline>
    <div className="notice"><Bot size={17} /> The agent registry is available. Execution is pending provider integration.</div>
    <div className="registry-grid">{agentCatalog.map(([name, role, description]) => <article className="card registry-card" key={name}>
      <div className="registry-head"><span className="registry-icon"><Bot size={18} /></span><Pill>{name === "ROYAL" ? "Orchestrator" : "Specialist"}</Pill></div>
      <h2>{name}</h2><small>{role}</small><p>{description}</p>
      <Link href={`/agents/${name.toLowerCase()}`} className="text-link">View agent <ChevronRight size={14} /></Link>
    </article>)}</div></>;
}

export function Sources({ sources }: { sources: WorkspaceData["sources"] }) {
  return <><Topline eyebrow="Intelligence" title="Source Library" description="Track the project brief and original strategy documents used to verify planning records." />
    <section className="card section-card"><div className="section-head"><div className="section-title"><FileText size={17} /><h2>Source documents</h2></div><Pill>{sources.length} records</Pill></div>
      {sources.length ? sources.map(item => <div className="simple-row source-row" key={item.key}>
        <span><strong>{item.title}</strong><small>{item.section}</small></span><Status value={item.state} /></div>) : <Empty text="There are no source records in this workspace." />}</section>
    <div className="notice">The roadmap and shortlist cite the brief by section. Original page references await the PDFs.</div>
  </>;
}

export function Settings({ data, density, contrast, update }: {
  data: WorkspaceData; density: string; contrast: boolean; update: (key: "density" | "contrast", value: string) => void;
}) {
  return <><Topline eyebrow="System" title="Settings" description="Review workspace access, display preferences and implementation readiness." />
    <section className="card section-card"><div className="section-head"><div className="section-title"><ShieldCheck size={16} /><h2>Workspace and access</h2></div></div>
      {[["Workspace", data.current.name], ["Role", data.current.role], ["Timezone", "Asia/Dubai"], ["Language", "English"], ["Mode", data.demo ? "Local development fixtures" : "Authenticated workspace"]].map(([key,value]) =>
        <div key={key} className="simple-row"><span>{key}</span><strong>{value}</strong></div>)}</section>
    <section className="card section-card"><div className="section-head"><h2>Display preferences</h2></div>
      <div className="simple-row"><label htmlFor="display-density">Density</label><select id="display-density" value={density} onChange={event => update("density", event.target.value)}><option>Comfortable</option><option>Compact</option></select></div>
      <div className="simple-row"><label htmlFor="display-contrast">High contrast</label><input id="display-contrast" type="checkbox" checked={contrast} onChange={event => update("contrast", String(event.target.checked))} /></div>
    </section>
    <section className="card section-card"><div className="section-head"><h2>Module readiness</h2></div>
      {[["Workspace operations", "Available"], ["Market Maze", "Partial"], ["Source reconciliation", "Awaiting PDF"], ["AI execution and retrieval", "Planned"],
        ["Visual automation and scheduling", "Planned"], ["Content, assets and community operations", "Planned"],
        ["Verified analytics and finance", "Awaiting integrations"]].map(([key,value]) =>
        <div key={key} className="simple-row"><span>{key}</span><Status value={value} /></div>)}
    </section>
  </>;
}

export function Alerts({ entries, open, notifications }: { entries: Entry[]; open: (entry: Entry) => void; notifications: boolean }) {
  const items = entries.filter(item => item.approval === "Pending" || (notifications && item.status === "Blocked"));
  return <><Topline eyebrow="Operations" title={notifications ? "Notifications" : "Approvals"} description={notifications
    ? "Review blockers and approval requests derived from current workspace records." : "Review records that need a decision."} />
    <section className="card section-card"><div className="section-head"><div className="section-title"><ClipboardCheck size={16} /><h2>Review queue</h2></div><Pill>{items.length}</Pill></div>
      {items.length ? items.map(item => <button className="simple-row full-row" onClick={() => open(item)} key={item.id}><strong>{item.title}</strong>
        <Status value={item.approval === "Pending" ? "Pending" : item.status} /></button>) : <Empty text="The review queue is clear." />}</section>
    {notifications && <div className="notice"><Activity size={17} /> Game metrics are unavailable pending a verified telemetry connection.</div>}</>;
}

export function Copilot() {
  return <><Topline eyebrow="Intelligence" title="AI Copilot" description="The conversational workspace depends on a configured provider and approved knowledge sources." />
    <section className="card standby-card"><LockKeyhole size={24} /><h2>Awaiting provider integration</h2>
      <p>Agent execution and document retrieval will become available after provider configuration and source indexing.</p>
      <Link href="/settings/integrations" className="button">Review integrations</Link></section></>;
}

export function Analytics() {
  return <><Topline eyebrow="Measurement" title="Analytics" description="Verified activity, retention and spending data will appear after their source integrations are connected." />
    <MetricGrid full /></>;
}
