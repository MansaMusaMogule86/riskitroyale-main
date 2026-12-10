"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleCheck, CircleDollarSign, Flag, Info, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { Dialog } from "@/components/dialog";
import { dateLabel, dubaiDay } from "@/lib/model";
import {
  blankLog, captainResult, gateRate, gateRooms, gateVerdict, pilotCap, sampleSprint, sprintDate, sprintDayNumber,
  sprintPlan, sprintStatuses, sprintTotals, type Captain, type DayLog, type SprintRow, type SprintState, type SprintStatus,
} from "@/lib/sprint";
import { liveGateVerdict, type GateFeed } from "@/lib/game-rounds";
import { Pill, Status, Topline } from "./dashboard";

const money = (value: number) => "$" + value.toLocaleString("en-US");
const statusValue = (status: SprintStatus) => status === "Done" ? "Completed" : status;
const count = (value: string) => Math.max(0, Math.floor(Number(value) || 0));

export function SprintBoard({ sprint, change }: { sprint: SprintState; change: (next: SprintState) => void }) {
  const [editing, setEditing] = useState<SprintRow | null>(null);
  const today = dubaiDay();
  const day = sprintDayNumber(sprint.start, today);
  const totals = sprintTotals(sprint);
  const [feed, setFeed] = useState<GateFeed | null>(null);
  useEffect(() => {
    let active = true;
    fetch("/api/game/gate").then(response => response.json()).then((data: GateFeed) => { if (active) setFeed(data); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const live = !!feed?.connected && feed.rounds > 0;
  const captains = live ? feed.captains : sprint.captains;
  const gate = live ? liveGateVerdict(feed.captains) : gateVerdict(sprint.captains, day);
  const gateTone = gate.verdict === "Go" ? "green" : gate.verdict === "No-go" ? "red" : "gold";
  const log = (row: SprintRow) => sprint.days[row.day] ?? blankLog;
  const setLog = (row: SprintRow, patch: Partial<DayLog>) =>
    change({ ...sprint, days: { ...sprint.days, [row.day]: { ...log(row), ...patch } } });
  const setCaptain = (index: number, patch: Partial<Captain>) =>
    change({ ...sprint, captains: sprint.captains.map((item, at) => at === index ? { ...item, ...patch } : item) });
  const dayText = day < 1 ? "Not started" : day > 14 ? "Complete" : `Day ${day}`;

  const table = (title: string, rows: SprintRow[], page: string, note: string) =>
    <section className="card section-card">
      <div className="section-head"><div className="section-title"><Flag size={17} /><h2>{title}</h2></div><Pill>Execution Appendix, page {page}</Pill></div>
      <div className="table-scroll"><table className="sprint-table">
        <thead><tr><th>Day</th><th>Owner</th><th>Target</th><th>Asset and call to action</th><th>Ext. cost</th><th>Review signal</th><th>Status</th><th>Logged result</th></tr></thead>
        <tbody>{rows.map(row => {
          const entry = log(row);
          return <tr key={row.day} className={row.day === day ? "sprint-today" : ""}>
            <td><span className="sprint-day">{String(row.day).padStart(2, "0")}</span><small>{dateLabel(sprintDate(sprint.start, row.day))}</small></td>
            <td>{row.owner}</td>
            <td>{row.target || "—"}</td>
            <td><strong>{row.asset}</strong><small>“{row.cta}”</small>
              {row.review && <small className="sprint-review"><Info size={12} />Plan review: {row.review}</small>}</td>
            <td className="mono">{row.approximate ? "~" : ""}{money(row.planned)}
              {entry.spent !== row.planned && (entry.status === "Done" || entry.spent > 0) && <small>spent {money(entry.spent)}</small>}</td>
            <td>{row.signal}</td>
            <td><select aria-label={`Status for day ${row.day}`} value={entry.status}
              onChange={event => setLog(row, { status: event.target.value as SprintStatus })}>
              {sprintStatuses.map(item => <option key={item}>{item}</option>)}</select></td>
            <td><button type="button" className="text-button sprint-result" onClick={() => setEditing(row)}>
              {entry.result || "+ Log result"}</button></td>
          </tr>;
        })}</tbody>
      </table></div>
      <div className="section-foot sprint-quote">“{note}”</div>
    </section>;

  return <>
    <Topline eyebrow="Growth" title="Launch Sprint" description="Fourteen days to fill the first room and bring players back, with the day-14 gate on paid media.">
      <label className="sprint-start">Sprint start<input type="date" value={sprint.start}
        onChange={event => event.target.value && change({ ...sprint, start: event.target.value })} /></label>
      <button type="button" className="button ghost" onClick={() => change(sampleSprint(today))}><RotateCcw size={14} />Reset sample</button>
    </Topline>
    <div className="notice"><Info size={15} />Plan rows are quoted from the Execution Appendix, pages A2 and A3. {live
      ? `Captain numbers are live from the game: ${feed.rounds.toLocaleString("en-US")} finished rounds, latest ${feed.lastFinished ? new Date(feed.lastFinished).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC" : "unknown"}. Results and spend are entered by hand and stored in this browser.`
      : "Results, spend and captain numbers are editable sample data, stored in this browser."}</div>

    <div className="metrics-grid">
      <article className="metric card"><div className="metric-title"><CalendarDays size={16} />Sprint day</div>
        <div className="metric-value">{day >= 1 && day <= 14 ? <>{day}<span className="metric-of"> / 14</span></> : "—"}</div>
        <div className="metric-detail">{dayText} · started {dateLabel(sprint.start)}</div></article>
      <article className="metric card"><div className="metric-title"><CircleCheck size={16} />Days done</div>
        <div className="metric-value">{totals.done}<span className="metric-of"> / 14</span></div>
        <div className="metric-detail">{totals.blocked ? `${totals.blocked} blocked` : "None blocked"}</div></article>
      <article className="metric card"><div className="metric-title"><CircleDollarSign size={16} />External spend</div>
        <div className="metric-value">{money(totals.spent)}</div>
        <div className="metric-detail">Planned ~{money(totals.planned)} · pilot cap {money(pilotCap)} (A13)</div></article>
      <article className="metric card"><div className="metric-title"><ShieldCheck size={16} />Paid media gate</div>
        <div className="metric-value sprint-verdict"><Pill tone={gateTone}><span className="pill-dot" />{gate.verdict}</Pill></div>
        <div className="metric-detail">{gate.reason}</div></article>
    </div>

    <ol className="sprint-strip card" aria-label="Sprint progress">{sprintPlan.map(row => {
      const state = log(row).status;
      return <li key={row.day} className={`${state.toLowerCase().replace(" ", "-")} ${row.day === day ? "today" : ""}`}
        title={`Day ${row.day}: ${row.asset} · ${state}`}><span>{row.day}</span><small>{row.day === day ? "Today" : state === "Not started" ? "" : state}</small></li>;
    })}</ol>

    <section className="card section-card">
      <div className="section-head"><div className="section-title"><Users size={17} /><h2>Day-14 gate</h2></div><span className="pill-group"><Pill tone={live ? "green" : ""}>{live ? "Live game data" : feed?.connected ? "Connected, no rounds yet" : "Game data not connected"}</Pill><Pill tone={gateTone}><span className="pill-dot" />{gate.verdict}</Pill></span></div>
      <p className="sprint-quote">“Paid only starts if two captains each hold a room twice with ≥20% D7 return. Otherwise we fix the room, not the budget.” <span>Execution Appendix, page A3</span></p>
      <div className="captain-grid">{captains.map((captain, index) => {
        const result = captainResult(captain);
        const percent = result.rate === null ? 0 : Math.min(100, result.rate * 100);
        return <div className="captain-card" key={index}>
          <div className="captain-head"><input readOnly={live} aria-label={`Captain ${index + 1} name`} value={captain.name} maxLength={60}
            onChange={event => setCaptain(index, { name: event.target.value })} />
            <Pill tone={result.pass ? "green" : ""}>{result.pass ? "Meets gate" : "Not yet"}</Pill></div>
          {live ? <p className="captain-community">Captain code from the game · returners are finishers back on a different day within 7 days (A11)</p> : <input className="captain-community" aria-label={`Captain ${index + 1} community`} value={captain.community} maxLength={80}
            onChange={event => setCaptain(index, { community: event.target.value })} />}
          <div className="captain-rate"><strong>{result.rate === null ? "—" : (result.rate * 100).toFixed(1) + "%"}</strong><span>D7 return</span></div>
          <div className="rate-bar" role="img" aria-label={`D7 return ${percent.toFixed(1)} percent against a ${gateRate * 100} percent gate`}>
            <i className={result.returns ? "pass" : ""} style={{ width: `${Math.min(100, percent * 2.5)}%` }} /><b style={{ left: `${gateRate * 250}%` }} /></div>
          <div className="rate-scale"><span>0%</span><span style={{ left: `${gateRate * 250}%` }}>{gateRate * 100}% gate</span><span>40%</span></div>
          <div className="captain-fields">
            <label>Rooms held<input readOnly={live} type="number" min={0} value={captain.rooms} onChange={event => setCaptain(index, { rooms: count(event.target.value) })} />
              <small className={result.rooms ? "ok" : ""}>needs {gateRooms}</small></label>
            <label>Finishers<input readOnly={live} type="number" min={0} value={captain.finishers} onChange={event => setCaptain(index, { finishers: count(event.target.value) })} />
              <small>confirmed</small></label>
            <label>Back by day 7<input readOnly={live} type="number" min={0} value={captain.returners}
              onChange={event => setCaptain(index, { returners: Math.min(count(event.target.value), captain.finishers) })} />
              <small>of finishers</small></label>
          </div>
        </div>;
      })}</div>
    </section>

    {table("Days 1–7 · Fill the first room", sprintPlan.slice(0, 7), "A2",
      "Days 1–7 cost almost nothing; the only real line is editing. If a room isn't full by day seven, we fix the invite before we add a dollar.")}
    {table("Days 8–14 · Make them come back", sprintPlan.slice(7), "A3",
      "Paid only starts if two captains each hold a room twice with ≥20% D7 return. Otherwise we fix the room, not the budget.")}

    {editing && <ResultDialog row={editing} initial={log(editing)} close={() => setEditing(null)}
      save={patch => { setLog(editing, patch); setEditing(null); }} />}
  </>;
}

function ResultDialog({ row, initial, close, save }: { row: SprintRow; initial: DayLog; close: () => void; save: (log: DayLog) => void }) {
  const [values, setValues] = useState(initial);
  return <Dialog close={close} title={`Day ${row.day} · ${row.asset}`}>
    <form className="form-stack" onSubmit={event => { event.preventDefault(); save(values); }}>
      <div className="detail-list">
        <div><span>Owner</span><strong>{row.owner}</strong></div>
        <div><span>Review signal</span><strong>{row.signal}</strong></div>
        <div><span>Planned ext. cost</span><strong>{row.approximate ? "~" : ""}{money(row.planned)}</strong></div>
      </div>
      <div className="form-columns">
        <label>Status<select value={values.status} onChange={event => setValues({ ...values, status: event.target.value as SprintStatus })}>
          {sprintStatuses.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Actual ext. spend (USD)<input type="number" min={0} value={values.spent}
          onChange={event => setValues({ ...values, spent: count(event.target.value) })} /></label>
      </div>
      <label>Result against the review signal<textarea data-initial-focus rows={3} maxLength={300} value={values.result}
        placeholder={row.signal} onChange={event => setValues({ ...values, result: event.target.value })} /></label>
      <div className="dialog-actions"><button className="button primary" type="submit">Save result</button>
        <button className="button ghost" type="button" onClick={close}>Cancel</button><Status value={statusValue(values.status)} /></div>
    </form>
  </Dialog>;
}
