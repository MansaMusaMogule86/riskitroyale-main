import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Role } from "@/lib/model";
import {
  blankOutreach, canApproveOutreach, outreachCommand, outreachLink, httpsAddress,
  type OutreachCommand, type OutreachFields, type OutreachRecord,
} from "@/lib/outreach";
import { Status } from "./dashboard";

export type UpdateOutreach = (key: string, command: OutreachCommand, revision: number) =>
  Promise<{ error?: string; record?: OutreachRecord }>;

export function OutreachPanel({ prospect, initial, role, update }: {
  prospect: string; initial?: OutreachRecord; role: Role; update: UpdateOutreach;
}) {
  const [record, setRecord] = useState(initial);
  const [fields, setFields] = useState<OutreachFields>(initial ?? blankOutreach);
  const [editing, setEditing] = useState(!initial);
  const [pending, setPending] = useState(false);
  const [confirmSuppression, setConfirmSuppression] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const link = record && outreachLink(record);
  const source = record && httpsAddress(record.source_url)?.href;
  const change = (field: keyof OutreachFields, value: string) => setFields(previous => ({ ...previous, [field]: value }));

  async function submit(command: OutreachCommand) {
    const parsed = outreachCommand.safeParse(command);
    setError("");
    setFeedback("");
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setPending(true);
    try {
      const result = await update(prospect, parsed.data, record?.revision ?? 0);
      if (result.error || !result.record) {
        setError(result.error ?? "The outreach change could not be saved.");
        return;
      }
      setRecord(result.record);
      setFields(result.record);
      setEditing(false);
      setConfirmSuppression(false);
    } catch {
      setError("The outreach change could not be saved. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function copyMessage() {
    setError("");
    setFeedback("");
    try {
      await navigator.clipboard.writeText(record?.body ?? "");
      setFeedback("Message copied.");
    } catch {
      setError("Copy the message from the draft below.");
    }
  }

  return <section className="form-stack" aria-label="Prospect outreach">
    <div><Status value={record?.status ?? "No outreach draft"} /></div>
    {record?.status === "Do not contact" ? <p className="dialog-copy">Outreach has been blocked for this prospect.</p> :
      editing ? <form className="form-stack" onSubmit={event => { event.preventDefault(); void submit({ type: "draft", fields }); }}>
        <p className="dialog-copy">Use a public business contact and record how you verified it. A Founder or Head of Marketing must approve the saved draft before handoff.</p>
        <label>Contact channel<select aria-label="Contact channel" value={fields.channel}
          onChange={event => setFields({ ...fields, channel: event.target.value === "social" ? "social" : "email", destination: "" })}>
          <option value="email">Business email</option><option value="social">Social profile</option></select></label>
        <label>{fields.channel === "email" ? "Public business email" : "Public profile URL"}
          <input type={fields.channel === "email" ? "email" : "url"} value={fields.destination}
            maxLength={fields.channel === "email" ? 254 : 800} onChange={event => change("destination", event.target.value)} required /></label>
        <label>Verification source URL<input type="url" maxLength={800} value={fields.source_url} required
          onChange={event => change("source_url", event.target.value)} /></label>
        <label>Consent or outreach basis<textarea rows={2} maxLength={500} value={fields.basis} required
          onChange={event => change("basis", event.target.value)} /></label>
        {fields.channel === "email" && <label>Subject<input value={fields.subject} required maxLength={180}
          onChange={event => change("subject", event.target.value)} /></label>}
        <label>Outreach message<textarea rows={4} maxLength={2000} value={fields.body} required onChange={event => change("body", event.target.value)} /></label>
        <div className="dialog-actions">
          <button className="button primary" disabled={pending}>Save outreach draft</button>
          {record && <button type="button" className="button" disabled={pending} onClick={() => {
            setFields(record);
            setEditing(false);
            setError("");
          }}>Cancel editing</button>}
        </div>
      </form> : record && <>
        <div className="detail-list"><div><span>Destination</span><strong className="outreach-value">{record.destination}</strong></div>
          <div><span>Verification source</span>{source && <a className="text-link" href={source} rel="noopener noreferrer" target="_blank">Open source <ExternalLink size={13} /></a>}</div>
          <div><span>Outreach basis</span><strong className="outreach-value">{record.basis}</strong></div>
          {record.channel === "email" && <div><span>Subject</span><strong className="outreach-value">{record.subject}</strong></div>}</div>
        <p className="dialog-copy outreach-value outreach-message">{record.body}</p>
        {record.status === "Draft" && !canApproveOutreach(role) && <p className="dialog-copy">Awaiting approval from a Founder or Head of Marketing.</p>}
        <div className="dialog-actions">
          {record.status === "Draft" && canApproveOutreach(role) && <button className="button primary" disabled={pending}
            onClick={() => void submit({ type: "approve" })}>Approve outreach</button>}
          {link && !pending && (record.channel === "email" ?
            <a className="button primary" href={link}>Open email draft</a> :
            <><a className="button primary" href={link} target="_blank" rel="noopener noreferrer">Open social profile <ExternalLink size={13} /></a>
              <button className="button" type="button" onClick={() => void copyMessage()}>Copy message</button></>)}
          {record.status === "Approved" && <button className="button" disabled={pending} onClick={() => void submit({ type: "contacted" })}>Mark as contacted</button>}
          {(record.status === "Draft" || record.status === "Approved") && <button className="button" disabled={pending} onClick={() => {
            setError("");
            setFeedback("");
            setEditing(true);
          }}>Edit draft</button>}
        </div>
        {record.status === "Approved" && <p className="dialog-copy">Send through your email or social account, then mark the prospect as contacted.</p>}
      </>}
    {record?.status !== "Do not contact" && (confirmSuppression ?
      <div className="dialog-actions"><p className="dialog-copy">Block future outreach from this workspace for this prospect?</p>
        <button className="button danger" disabled={pending} onClick={() => void submit({ type: "suppress" })}>Confirm do not contact</button>
        <button className="button" disabled={pending} onClick={() => setConfirmSuppression(false)}>Cancel</button></div> :
      <div><button className="text-button" disabled={pending} onClick={() => setConfirmSuppression(true)}>Mark do not contact</button></div>)}
    {error && <p role="alert" className="form-error">{error}</p>}
    {feedback && <p role="status">{feedback}</p>}
  </section>;
}
