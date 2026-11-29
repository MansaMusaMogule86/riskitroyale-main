import { describe, expect, it } from "vitest";
import { initialProspects, sprint } from "../../src/lib/catalog";
import { blankEntry, dailyPriorities, dubaiDay, entrySchema, hasPermission, opportunityScore, type Entry } from "../../src/lib/model";

describe("strategy and shortlist", () => {
  it("deduplicates the overlapping media and creator names and preserves both references", () => {
    expect(initialProspects).toHaveLength(17);
    for (const key of ["bankless", "the-defiant"]) {
      expect(initialProspects.filter(item => item.key === key)).toHaveLength(1);
      expect(initialProspects.find(item => item.key === key)?.references).toHaveLength(2);
    }
    expect(initialProspects.every(item => item.verification === "Unverified prospect")).toBe(true);
    expect(initialProspects.map(item => item.name).join()).not.toMatch(/telegram|caller|fatbanker/i);
    expect(sprint).toHaveLength(14);
  });
});

describe("operational rules", () => {
  it("validates record kinds, fields and schedule order", () => {
    const mission = { ...blankEntry("mission"), title: "Founding cohort" };
    expect(entrySchema.safeParse(mission).success).toBe(true);
    expect(entrySchema.safeParse({ ...mission, status: "To do" }).success).toBe(false);
    expect(entrySchema.safeParse({ ...mission, starts_on: "2026-12-03", due_on: "2026-12-01" }).success).toBe(false);
  });

  it("requires both approvals to run an opportunity and calculates a weighted score", () => {
    const opportunity = { ...blankEntry("opportunity"), title: "Event format", status: "Running" };
    expect(entrySchema.safeParse(opportunity).success).toBe(false);
    expect(entrySchema.safeParse({ ...opportunity, approval: "Approved", compliance: "Blocked" }).success).toBe(false);
    expect(entrySchema.safeParse({ ...opportunity, approval: "Approved", compliance: "Cleared" }).success).toBe(true);
    expect(opportunityScore([5, 0, 5, 0, 0, 0])).toBe(45);
  });

  it("selects actionable priorities and uses the Dubai date boundary", () => {
    const task = (id: string, fields: Partial<Entry> = {}): Entry => ({
      ...blankEntry("task"), id, title: id, created_at: "2026-11-29T00:00:00Z", updated_at: "2026-11-29T00:00:00Z", ...fields,
    });
    const items = [task("future", { priority: "Critical", due_on: "2026-11-30" }),
      task("ready", { due_on: "2026-11-29" }), task("waiting", { dependency_id: "future" }),
      task("blocked", { status: "Blocked" }), task("approval required", { approval: "Pending" })];
    expect(dailyPriorities(items, "2026-11-29").map(item => item.title)).toEqual(["ready", "future"]);
    expect(dubaiDay(new Date("2026-11-28T21:02:00Z"))).toBe("2026-11-29");
  });

  it("does not authorize reader writes or give analysts mission access", () => {
    expect(hasPermission("Read-only Viewer", "task")).toBe(false);
    expect(hasPermission("Analyst", "mission")).toBe(false);
    expect(hasPermission("Analyst", "opportunity")).toBe(true);
    expect(hasPermission("Developer", "integration")).toBe(true);
  });
});
