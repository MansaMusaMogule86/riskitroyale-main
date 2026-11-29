"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, ChevronDown, ChevronRight, CircleHelp, Crown, PanelLeftClose, PanelLeftOpen, PanelRight,
  Plus, Search, Settings2, Sparkles, X,
} from "lucide-react";
import { Brand } from "./brand";
import { Dialog } from "./dialog";
import { EntryEditor } from "./entry-editor";
import { navigation, pages } from "@/lib/navigation";
import { dubaiDay, entrySchema, hasPermission, type Entry, type EntryInput, type Integration, type Kind, type WorkspaceData } from "@/lib/model";
import { blankOutreach, outreachChange, type OutreachCommand, type OutreachRecord } from "@/lib/outreach";
import { updateOutreach } from "@/server/outreach";
import { deleteEntry, saveEntry, saveIntegrationPreference, saveProspectNote, signOut, switchWorkspace } from "@/server/actions";
import { Dashboard, IntelligencePanel } from "@/features/dashboard";
import { ExecutionView, Records, Roadmap } from "@/features/execution";
import { Alerts, Analytics, Copilot, Integrations, Prospects, Settings, Sources, Workforce } from "@/features/registry";

const demoPrefix = "royal-fixtures-v1:";
function usePreference<T>(key: string, initial: T, enabled = true) {
  const [stored, setStored] = useState<{ value: T } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setStored({ value: JSON.parse(raw) as T });
    } catch {
      // A blocked or invalid browser store leaves the initial value in use.
    }
  }, [enabled, key]);
  const update = useCallback((value: T) => {
    setStored({ value });
    if (enabled) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Limited to this tab. */ }
    }
  }, [enabled, key]);
  return [stored ? stored.value : initial, update] as const;
}

export function WorkspaceApp({ initial, children }: { initial: WorkspaceData; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [demoEntries, setDemoEntries] = usePreference(demoPrefix + "entries", initial.entries, initial.demo);
  const [demoProspects, setDemoProspects] = usePreference(demoPrefix + "prospects", initial.prospects, initial.demo);
  const [demoOutreach, setDemoOutreach] = usePreference(demoPrefix + "outreach", initial.outreach, initial.demo);
  const [demoIntegrations, setDemoIntegrations] = usePreference(demoPrefix + "integrations", initial.integrations, initial.demo);
  const [density, setDensity] = usePreference("royal-density", "Comfortable");
  const [contrast, setContrast] = usePreference("royal-contrast", false);
  const [collapsed, setCollapsed] = usePreference("royal-nav-collapsed", false);
  const [insights, setInsights] = usePreference("royal-insights-visible", true);
  const [mobileNav, setMobileNav] = useState(false);
  const [mobileInsights, setMobileInsights] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<{ kind: Kind; record?: Entry }>();
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const entries = initial.demo ? demoEntries : initial.entries;
  const prospects = initial.demo ? demoProspects : initial.prospects;
  const integrations = initial.demo ? demoIntegrations : initial.integrations;
  const outreach = initial.demo ? demoOutreach : initial.outreach;
  const data = { ...initial, prospects, outreach };
  const writable = (kind: Kind) => hasPermission(data.current.role, kind);
  const create = (kind: Kind) => setEditor({ kind });
  const open = (record: Entry) => setEditor({ kind: record.kind, record });
  const group = navigation.find(item => item.items.some(page => page.path === path));
  const currentPage = pages.find(item => item.path === path);
  const title = currentPage?.label ?? path.split("/").at(-1)?.toUpperCase() ?? "Workspace";
  const groupLabel = group?.label ?? (path.startsWith("/agents/") ? "Intelligence" : "Workspace");
  const alertCount = entries.filter(item => item.approval === "Pending" || item.status === "Blocked").length;

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setPalette(value => !value);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(undefined), 4200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  async function persist(input: EntryInput, id?: string) {
    const validation = entrySchema.safeParse(input);
    if (!validation.success) return { error: validation.error.issues[0].message };
    if (!initial.demo) {
      const result = await saveEntry(validation.data, id);
      if (result.error) return result;
    } else {
      const ids = new Set(id ? [id] : []);
      let dependency = input.dependency_id;
      while (dependency) {
        if (ids.has(dependency)) return { error: "A dependency cycle is not allowed." };
        ids.add(dependency);
        dependency = entries.find(item => item.id === dependency)?.dependency_id ?? "";
      }
      const now = new Date().toISOString();
      const base = entries.find(item => item.id === id);
      const record = { ...validation.data, id: id ?? crypto.randomUUID(), created_at: base?.created_at ?? now, updated_at: now };
      setDemoEntries(base ? entries.map(item => item.id === id ? record : item) : [record, ...entries]);
    }
    setMessage({ text: id ? "Record updated." : "Record created." });
    return {};
  }

  async function remove(id: string) {
    if (!initial.demo) {
      const result = await deleteEntry(id);
      if (result.error) return result;
    } else {
      if (entries.some(item => item.mission_id === id || item.dependency_id === id))
        return { error: "Remove linked records or dependencies before deleting this record." };
      setDemoEntries(entries.filter(item => item.id !== id));
    }
    setMessage({ text: "Record deleted." });
    return {};
  }

  async function changeNote(key: string, note: string) {
    if (!initial.demo) {
      const result = await saveProspectNote(key, note);
      if (result.error) return result;
    } else setDemoProspects(prospects.map(item => item.key === key ? { ...item, notes: note } : item));
    setMessage({ text: "Prospect note saved." });
    return {};
  }

  async function changeOutreach(key: string, command: OutreachCommand, revision: number) {
    if (!initial.demo) return updateOutreach(initial.current.id, key, command, revision);
    const existing = outreach.find(item => item.key === key);
    if (revision !== (existing?.revision ?? 0)) return { error: "Close the prospect and reopen the latest draft." };
    const changes = outreachChange(command, existing?.status, initial.current.role);
    if (!changes) return { error: "This outreach change is unavailable." };
    const record: OutreachRecord = { ...blankOutreach, ...existing, ...changes, key, revision: revision + 1 };
    if (record.destination && outreach.some(item => item.key !== key && item.channel === record.channel &&
      item.destination.toLowerCase() === record.destination.toLowerCase())) {
      return { error: "This destination is already in use by another prospect in this workspace." };
    }
    setDemoOutreach([...outreach.filter(item => item.key !== key), record]);
    return { record };
  }

  async function setIntegration(provider: string, enabled: boolean) {
    if (!initial.demo) {
      const result = await saveIntegrationPreference(provider, enabled);
      if (result.error) return result;
    } else setDemoIntegrations([...integrations.filter(item => item.provider !== provider), { provider, enabled, updated_at: new Date().toISOString() }]);
    setMessage({ text: "Configuration preference saved." });
    return {};
  }

  async function toggleTask(record: Entry) {
    try {
      const result = await persist({ ...record, status: record.status === "Completed" ? "To do" : "Completed" }, record.id);
      if (result.error) setMessage({ text: result.error, error: true });
    } catch {
      setMessage({ text: "The task could not be saved.", error: true });
    }
  }

  const complete = writable("task") ? (record: Entry) => { void toggleTask(record); } : undefined;
  const controls = { entries, open, create, writable, complete };
  const visiblePages = pages.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  const visibleRecords = query.trim() ? entries.filter(item => item.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8) : [];
  const display = path === "/command-center" ? <Dashboard data={data} entries={entries} open={open} complete={complete} create={writable("note") ? () => create("note") : undefined} />
    : path === "/daily-briefing" || path === "/focus" ? <ExecutionView key={path} {...controls} focus={path === "/focus"} />
    : path === "/strategy/roadmap" ? <Roadmap milestones={data.milestones} />
    : path === "/strategy/missions" ? <Records key={path} {...controls} kind="mission" />
    : path === "/strategy/market-maze" ? <><Records key="opportunities" {...controls} kind="opportunity" /><Records key="decisions" {...controls} kind="decision" /></>
    : path === "/operations/tasks" ? <Records key={path} {...controls} kind="task" />
    : path === "/crm/creators" ? <Prospects data={data} changeNote={changeNote} updateOutreach={changeOutreach} />
    : path.startsWith("/agents") ? <Workforce pathname={path.toLowerCase()} entries={entries} open={open} />
    : path === "/intelligence/sources" ? <Sources sources={data.sources} />
    : path === "/settings/integrations" ? <Integrations data={data} preferences={integrations} setPreference={setIntegration} />
    : path === "/settings" ? <Settings data={data} density={density} contrast={contrast} update={(key, value) => {
      if (key === "contrast") setContrast(value === "true"); else setDensity(value);
    }} />
    : path === "/ai-copilot" ? <Copilot />
    : path === "/analytics" ? <Analytics />
    : path === "/notifications" || path === "/operations/approvals"
      ? <Alerts entries={entries} open={open} notifications={path === "/notifications"} />
      : null;

  return <div className={`workspace ${collapsed ? "nav-collapsed" : ""} ${!insights ? "hide-insights" : ""} ${mobileNav ? "mobile-nav-on" : ""} ${mobileInsights ? "mobile-insights-on" : ""} ${contrast ? "high-contrast" : ""} ${density === "Compact" ? "compact" : ""}`}>
    <a className="skip-link" href="#main">Skip to content</a>
    {mobileNav && <button className="mobile-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <aside className="sidebar">
      <div className="sidebar-brand"><Link href="/command-center" onClick={() => setMobileNav(false)} aria-label="Royal Intelligence home"><Brand /></Link>
        <button type="button" className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18} /></button></div>
      <details className="workspace-select"><summary><span className="workspace-icon"><Crown size={15} /></span><span className="workspace-copy"><strong>{data.current.name}</strong><small>Growth workspace</small></span><ChevronDown size={14} className="workspace-chevron" /></summary>
        <div className="menu-popover workspace-options">{data.workspaces.map(workspace => <form action={switchWorkspace.bind(null, workspace.id)} key={workspace.id}>
          <button type="submit" className="menu-item" disabled={workspace.id === data.current.id}>{workspace.name} <small>{workspace.role}</small></button></form>)}</div></details>
      <nav aria-label="Main navigation" className="navigation">{navigation.map(item => <div key={item.label} className="nav-group">
        <div className="nav-label">{item.label}</div>{item.items.map(({ path: href, label, icon: Icon }) => {
          const active = path === href || (href === "/agents" && path.startsWith("/agents/"));
          return <Link href={href} onClick={() => setMobileNav(false)} className={`nav-link ${active ? "active" : ""}`} key={href}
            title={label} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.65} /><span>{label}</span></Link>;
        })}</div>)}</nav>
      <div className="sidebar-bottom"><Link href="/ai-copilot" title="AI Copilot" className="copilot-link"><Sparkles size={16} /><span>AI Copilot</span><ChevronRight size={14} className="end" /></Link>
        <div className="sidebar-mode"><span className="sidebar-mode-dot" /><span>{data.demo ? "Development workspace" : "Private workspace"}</span></div></div>
    </aside>
    <header className="header">
      <button type="button" className="icon-button sidebar-toggle" title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
      <button type="button" className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(!mobileNav)}><PanelLeftOpen size={19} /></button>
      <div className="breadcrumbs"><span>{groupLabel}</span><ChevronRight size={13} /><strong>{title}</strong></div>
      <div className="header-actions">
        <button className="search-trigger" onClick={() => { setQuery(""); setPalette(true); }} aria-label="Search workspace"><Search size={15} /><span>Search workspace</span><kbd>Ctrl K</kbd></button>
        {writable("task") && <button className="button header-new" title="New task" aria-label="New task" onClick={() => create("task")}><Plus size={16} /><span>New task</span></button>}
        <Link className="icon-button notification" href="/notifications" aria-label={`Notifications${alertCount ? `, ${alertCount} to review` : ""}`}><Bell size={18} />{alertCount > 0 && <span />}</Link>
        <button className="icon-button insights-toggle" title="Toggle intelligence panel" aria-label="Toggle intelligence panel" onClick={() => {
          if (window.matchMedia("(max-width: 1140px)").matches) setMobileInsights(!mobileInsights);
          else setInsights(!insights);
        }}><PanelRight size={18} /></button>
        <details className="profile"><summary aria-label="Profile menu" title="Profile menu"><span>{data.demo ? "RR" : data.email.slice(0, 2).toUpperCase()}</span></summary>
          <div className="menu-popover profile-menu"><strong>{data.email}</strong><small>{data.current.role}</small>
            <Link href="/settings" className="menu-item"><Settings2 size={15} /> Settings</Link>
            {data.demo ? <Link href="/login" className="menu-item">Authentication screen</Link> :
              <form action={signOut}><button className="menu-item">Sign out</button></form>}</div></details>
      </div>
    </header>
    <main className="main-content" id="main" tabIndex={-1}>
      {data.error && path !== "/command-center" && <div className="notice bad" role="alert">{data.error}</div>}
      {display ?? children}
      <footer className="main-footer"><span>Riskit Royale Growth OS</span><span>Asia/Dubai · {dubaiDay()}</span></footer>
    </main>
    {mobileInsights && <button className="mobile-scrim insights-scrim" type="button" aria-label="Close intelligence panel" onClick={() => setMobileInsights(false)} />}
    <IntelligencePanel data={data} path={path} entries={entries} selected={editor?.record} />
    {editor && <EntryEditor key={editor.record?.id ?? editor.kind} initial={editor.record} kind={editor.kind} entries={entries}
      role={data.current.role} save={persist} remove={remove} close={() => setEditor(undefined)} />}
    {palette && <Dialog title="Search workspace" close={() => setPalette(false)} className="palette">
      <label className="search-input palette-search"><Search size={19} /><input data-initial-focus placeholder="Search pages and workspace records…" aria-label="Search pages and records" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className="palette-list">{visiblePages.map(item => <button key={item.path} className="menu-item" onClick={() => { setPalette(false); router.push(item.path); }}>
        <item.icon size={16} />{item.label}<ChevronRight size={14} className="end" /></button>)}
        {visibleRecords.map(item => <button key={item.id} className="menu-item" onClick={() => { setPalette(false); open(item); }}>
          <CircleHelp size={16} />{item.title}<small className="end">{item.kind}</small></button>)}
        {!visibleRecords.length && !visiblePages.length && <p className="soft">No records or pages match.</p>}
      </div>
    </Dialog>}
    {message && <div className={`toast ${message.error ? "bad" : ""}`} role={message.error ? "alert" : "status"}>{message.text}
      <button className="icon-button" aria-label="Dismiss message" onClick={() => setMessage(undefined)}><X size={15} /></button></div>}
  </div>;
}
