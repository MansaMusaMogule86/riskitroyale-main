"use client";

import { useState } from "react";
import { agentNames } from "@/lib/catalog";
import { blankEntry, entrySchema, hasPermission, priorities, scoringDimensions, stages, type Entry, type EntryInput, type Kind, type Role } from "@/lib/model";
import { Dialog } from "./dialog";

type Result = { error?: string };
export function EntryEditor({ initial, kind, entries, role, save, remove, close }: {
  initial?: Entry; kind: Kind; entries: Entry[]; role: Role;
  save: (input: EntryInput, id?: string) => Promise<Result>;
  remove: (id: string) => Promise<Result>;
  close: () => void;
}) {
  const [values, setValues] = useState<EntryInput>(initial ?? blankEntry(kind));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const writable = hasPermission(role, kind);
  const leadership = ["Founder", "Head of Marketing"].includes(role);
  const canDelete = leadership || role === "Marketing Manager";
  const set = <K extends keyof EntryInput>(key: K, value: EntryInput[K]) => setValues(previous => ({ ...previous, [key]: value }));
  const options = (values: readonly string[]) => values.map(value => <option key={value}>{value}</option>);
  const general = kind === "mission" || kind === "task";
  async function perform(action: () => Promise<Result>) {
    setBusy(true);
    setError("");
    try {
      const result = await action();
      if (result.error) setError(result.error);
      else close();
    } catch {
      setError("The request failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return <Dialog close={close} title={initial ? (writable ? `Edit ${kind}` : `View ${kind}`) : `New ${kind}`} className="entry-dialog">
    <form className="form-stack" onSubmit={event => {
      event.preventDefault();
      const parsed = entrySchema.safeParse(values);
      if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
      void perform(() => save(parsed.data, initial?.id));
    }}>
      <fieldset disabled={busy || !writable} className="form-stack">
        <label>Title<input value={values.title} maxLength={150} required onChange={event => set("title", event.target.value)} /></label>
        <label>{kind === "note" ? "Note" : kind === "decision" ? "Rationale" : "Description"}<textarea value={values.summary} maxLength={4000} rows={3} onChange={event => set("summary", event.target.value)} /></label>
        <div className="form-columns">
          <label>Status<select value={values.status} onChange={event => set("status", event.target.value)}>{options(stages[kind])}</select></label>
          {kind !== "note" && <label>Owner<input value={values.owner} maxLength={100} onChange={event => set("owner", event.target.value)} /></label>}
        </div>
        {general && <>
          <div className="form-columns"><label>Priority<select value={values.priority} onChange={event => set("priority", event.target.value as EntryInput["priority"])}>{options(priorities)}</select></label>
            <label>Related agent<select value={values.agent} onChange={event => set("agent", event.target.value)}><option value="">Unassigned</option>{options(agentNames)}</select></label></div>
          <div className="form-columns"><label>Start date<input type="date" value={values.starts_on} onChange={event => set("starts_on", event.target.value)} /></label>
            <label>Due date<input type="date" value={values.due_on} onChange={event => set("due_on", event.target.value)} /></label></div>
          <div className="form-columns"><label>Dependency<select value={values.dependency_id} onChange={event => set("dependency_id", event.target.value)}>
            <option value="">None</option>{entries.filter(item => item.id !== initial?.id && ["task", "mission"].includes(item.kind)).map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
            {kind === "task" ? <label>Mission<select value={values.mission_id} onChange={event => set("mission_id", event.target.value)}>
              <option value="">Unassigned</option>{entries.filter(item => item.kind === "mission").map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label> :
              <label>Budget (AED)<input type="number" min="0" max="1000000000" step="0.01" value={values.budget_aed} onChange={event => set("budget_aed", Number(event.target.value))} /></label>}</div>
          {kind === "task" && <label>Estimated minutes<input type="number" min="0" max="10000" value={values.effort_minutes} onChange={event => set("effort_minutes", Number(event.target.value))} /></label>}
        </>}
        {(kind === "mission" || kind === "opportunity") && <>
          <label>{kind === "opportunity" ? "Experiment design" : "Deliverables"}<textarea value={values.deliverables} maxLength={4000} rows={2} onChange={event => set("deliverables", event.target.value)} /></label>
          <label>{kind === "opportunity" ? "Success and failure criteria" : "Acceptance criteria"}<textarea value={values.acceptance} maxLength={4000} rows={2} onChange={event => set("acceptance", event.target.value)} /></label>
        </>}
        {kind !== "note" && <label>{kind === "opportunity" ? "Supporting and contradictory evidence" : "Evidence or source reference"}<textarea value={values.evidence} maxLength={4000} rows={2} onChange={event => set("evidence", event.target.value)} /></label>}
        {kind === "opportunity" && <><div className="form-columns">
          <label>Compliance<select disabled={!leadership} value={values.compliance} onChange={event => set("compliance", event.target.value as EntryInput["compliance"])}>{options(["Unreviewed", "Cleared", "Blocked"])}</select></label>
          <label>Review date<input type="date" value={values.due_on} onChange={event => set("due_on", event.target.value)} /></label></div>
          <div className="form-columns">{scoringDimensions.map((name, index) => <label key={name}>{name} (0–5)<input type="number" min="0" max="5" value={values.scores[index]}
            onChange={event => set("scores", values.scores.map((score, i) => i === index ? Number(event.target.value) : score))} /></label>)}</div></>}
        {(general || kind === "opportunity") && <label>Approval<select value={values.approval} disabled={!leadership && ["Approved", "Rejected"].includes(values.approval)}
          onChange={event => set("approval", event.target.value as EntryInput["approval"])}>{options(leadership || ["Approved","Rejected"].includes(values.approval) ? ["Not required", "Pending", "Approved", "Rejected"] : ["Not required", "Pending"])}</select></label>}
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      {confirmation && <div className="notice bad" role="alert">Delete this {kind}? This removes it from the workspace.</div>}
      <div className="dialog-actions">
        {initial && canDelete && !confirmation && <button type="button" className="button danger ghost" disabled={busy} onClick={() => setConfirmation(true)}>Delete</button>}
        {initial && canDelete && confirmation && <button type="button" className="button danger" disabled={busy} onClick={() => void perform(() => remove(initial.id))}>Confirm deletion</button>}
        <div className="spacer" />
        <button type="button" className="button" onClick={close}>{writable ? "Cancel" : "Close"}</button>
        {writable && <button type="submit" className="button primary" disabled={busy}>{busy ? "Saving…" : `Save ${kind}`}</button>}
      </div>
    </form>
  </Dialog>;
}
