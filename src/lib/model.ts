import type { SprintState } from "./sprint";
import type { OutreachRecord } from "./outreach";
import { z } from "zod";

export const roles = [
  "Founder", "Head of Marketing", "Marketing Manager", "Content Editor", "Community Manager",
  "Analyst", "Finance Reviewer", "Compliance Reviewer", "Developer", "Read-only Viewer",
] as const;

export type Role = typeof roles[number];
export type Kind = "mission" | "task" | "opportunity" | "decision" | "note";
export const priorities = ["Critical", "High", "Normal", "Low"] as const;
export const stages = {
  mission: ["Planned", "In progress", "Blocked", "Completed"],
  task: ["To do", "In progress", "Blocked", "Completed"],
  opportunity: ["Discovered", "Researching", "Validated", "Experiment proposed", "Awaiting approval", "Running", "Evaluating", "Approved", "Rejected", "Archived"],
  decision: ["Proposed", "Accepted", "Superseded"],
  note: ["Inbox", "Archived"],
} as const;

const isoDate = z.union([z.literal(""), z.iso.date()]);
const text = z.string().trim().max(4000);
export const entrySchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(150),
  kind: z.enum(["mission", "task", "opportunity", "decision", "note"]),
  status: z.string(),
  priority: z.enum(priorities),
  summary: text,
  owner: z.string().trim().max(100),
  starts_on: isoDate,
  due_on: isoDate,
  mission_id: z.union([z.uuid(), z.literal("")]),
  dependency_id: z.union([z.uuid(), z.literal("")]),
  effort_minutes: z.coerce.number().int().min(0).max(10000),
  budget_aed: z.coerce.number().min(0).max(1000000000),
  deliverables: text,
  acceptance: text,
  evidence: text,
  agent: z.string().trim().max(40),
  approval: z.enum(["Not required", "Pending", "Approved", "Rejected"]),
  compliance: z.enum(["Unreviewed", "Cleared", "Blocked"]),
  scores: z.array(z.number().int().min(0).max(5)).length(6),
}).superRefine((entry, ctx) => {
  const reject = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (!(stages[entry.kind] as readonly string[]).includes(entry.status)) reject("status", "Select a valid status.");
  if (entry.starts_on && entry.due_on && entry.starts_on > entry.due_on) reject("due_on", "Due date must be on or after the start date.");
  if (entry.mission_id && entry.kind !== "task") reject("mission_id", "Only tasks can be assigned to a mission.");
  if (entry.dependency_id && entry.kind !== "task" && entry.kind !== "mission") reject("dependency_id", "Only missions and tasks can have dependencies.");
  if (entry.kind === "opportunity" && ["Running", "Evaluating", "Approved"].includes(entry.status) &&
    (entry.compliance !== "Cleared" || entry.approval !== "Approved")) {
    reject("status", "Record compliance clearance and approval before moving this opportunity forward.");
  }
});

export type EntryInput = z.infer<typeof entrySchema>;
export type Entry = EntryInput & { id: string; created_at: string; updated_at: string };
export type Prospect = {
  key: string; name: string; language: string | null; categories: string[];
  references: string[]; verification: "Unverified prospect"; notes: string;
};
export type Source = { key: string; title: string; state: string; section: string };
export type Milestone = { id: string; horizon: number; day: number; title: string; verification: string };
export type Integration = { provider: string; enabled: boolean; updated_at: string };
export type Workspace = { id: string; name: string; role: Role };
export type WorkspaceData = {
  current: Workspace;
  workspaces: Workspace[];
  email: string;
  entries: Entry[];
  prospects: Prospect[];
  outreach: OutreachRecord[];
  sources: Source[];
  integrations: Integration[];
  sprint: SprintState;
  milestones: Milestone[];
};

export function hasPermission(role: Role, kind: Kind | "integration" | "prospect") {
  if (role === "Founder" || role === "Head of Marketing") return true;
  if (kind === "integration") return role === "Developer";
  if (kind === "prospect") return role === "Marketing Manager";
  if (kind === "mission" || kind === "decision") return role === "Marketing Manager";
  if (kind === "opportunity") return role === "Marketing Manager" || role === "Analyst";
  return role !== "Read-only Viewer";
}

export const weights = [25, 20, 20, 15, 10, 10];
export const scoringDimensions = ["Evidence quality", "Strategic relevance", "Operational value", "Feasibility", "Cost efficiency", "Time to validation"];
export function opportunityScore(scores: readonly number[]) {
  return Math.round(weights.reduce((total, weight, index) => total + weight * (scores[index] ?? 0) / 5, 0));
}

export function dubaiDay(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return ["year", "month", "day"].map(type => parts.find(part => part.type === type)?.value).join("-");
}

export function dateLabel(value: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  if (!value) return "No deadline";
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "Asia/Dubai" }).format(new Date(value));
}

export function hasOpenDependency(entry: Entry, entries: Entry[]) {
  const dependency = entries.find(item => item.id === entry.dependency_id);
  return Boolean(dependency && dependency.status !== "Completed");
}

export function dailyPriorities(entries: Entry[], today = dubaiDay()) {
  return entries.filter(item => item.kind === "task" && !["Completed", "Blocked"].includes(item.status) &&
    !["Pending", "Rejected"].includes(item.approval) && !hasOpenDependency(item, entries))
    .sort((left, right) => {
      const urgency = (entry: Entry) => entry.due_on && entry.due_on <= today ? 0 : 1;
      return urgency(left) - urgency(right) || priorities.indexOf(left.priority) - priorities.indexOf(right.priority) ||
        (left.due_on || "9999").localeCompare(right.due_on || "9999") || left.created_at.localeCompare(right.created_at);
    }).slice(0, 3);
}

export function blankEntry(kind: Kind): EntryInput {
  return {
    title: "", kind, summary: "", status: stages[kind][0], priority: "Normal", owner: "",
    starts_on: "", due_on: "", mission_id: "", dependency_id: "", effort_minutes: 0,
    budget_aed: 0, deliverables: "", acceptance: "", evidence: "", agent: "",
    approval: "Not required", compliance: "Unreviewed", scores: [0, 0, 0, 0, 0, 0],
  };
}
