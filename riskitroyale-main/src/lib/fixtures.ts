import { sampleSprint } from "./sprint";
import { initialProspects, sourceCatalog, sprint } from "./catalog";
import { blankEntry, dubaiDay, type Entry, type EntryInput, type WorkspaceData } from "./model";

const dayOffset = (days: number) => dubaiDay(new Date(Date.now() + days * 86400000));
const demoWorkspace = { id: "a0000000-0000-4000-8000-000000000001", name: "Riskit Royale", role: "Head of Marketing" } as const;

function fixture(id: number, values: Partial<EntryInput> & Pick<EntryInput, "kind" | "title">): Entry {
  return {
    ...blankEntry(values.kind), ...values, id: `10000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
    created_at: `${dayOffset(-2)}T08:00:00.000Z`, updated_at: `${dayOffset(-1)}T08:00:00.000Z`,
  };
}
const missions = [
  fixture(1, { kind: "mission", title: "Founding cohort preparation", summary: "Set the criteria and readiness checks for the founding cohort.", status: "In progress", priority: "High", owner: "Community", due_on: dayOffset(3), agent: "ATLAS" }),
  fixture(2, { kind: "mission", title: "Website & Telegram measurement", summary: "Map product events across website and Telegram.", status: "Blocked", priority: "High", owner: "Analytics", due_on: dayOffset(5), agent: "ORACLE" }),
  fixture(3, { kind: "mission", title: "First practice event", summary: "Prepare the community event checklist and moderation coverage.", priority: "Normal", owner: "Community", due_on: dayOffset(7), agent: "EXECUTOR" }),
];
const entries = [...missions,
  fixture(4, { kind: "task", title: "Define founding cohort criteria", status: "In progress", priority: "High", owner: "Community", due_on: dayOffset(0), mission_id: missions[0].id, effort_minutes: 35 }),
  fixture(5, { kind: "task", title: "Review the 14-day launch sequence", priority: "High", owner: "Strategy", due_on: dayOffset(0), mission_id: missions[0].id, effort_minutes: 25 }),
  fixture(6, { kind: "task", title: "Review round-finish event schema", priority: "Normal", owner: "Analytics", due_on: dayOffset(1), mission_id: missions[1].id, effort_minutes: 45 }),
  fixture(7, { kind: "task", title: "Confirm game event access", status: "Blocked", priority: "High", owner: "Engineering", due_on: dayOffset(2), mission_id: missions[1].id }),
  fixture(8, { kind: "task", title: "Review community event checklist", priority: "Normal", owner: "Community", approval: "Pending", due_on: dayOffset(3), mission_id: missions[2].id }),
  fixture(9, { kind: "task", title: "Create the launch workspace", status: "Completed", owner: "Operations", mission_id: missions[0].id }),
];

export function developmentData(): WorkspaceData {
  return { current: demoWorkspace, workspaces: [demoWorkspace], email: "Operator",
    entries, prospects: initialProspects, outreach: [], sources: sourceCatalog, integrations: [], sprint: sampleSprint(dubaiDay()),
    milestones: sprint.map((title, index) => ({ id: title, horizon: 14, day: index + 1, title, verification: "Provisional" })) };
}
