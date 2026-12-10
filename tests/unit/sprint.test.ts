import { describe, expect, it } from "vitest";
import { captainResult, gateVerdict, sampleSprint, sprintDate, sprintDayNumber, sprintPlan, sprintTotals } from "../../src/lib/sprint";

const captain = (rooms: number, finishers: number, returners: number) => ({ name: "", community: "", rooms, finishers, returners });

describe("launch sprint", () => {
  it("keeps the fourteen appendix rows and their planned external cost", () => {
    expect(sprintPlan.map(row => row.day)).toEqual(Array.from({ length: 14 }, (_, index) => index + 1));
    expect(sprintPlan.filter(row => row.page === "A2")).toHaveLength(7);
    expect(sprintPlan.reduce((sum, row) => sum + row.planned, 0)).toBe(600);
  });

  it("counts sprint days from the start date", () => {
    expect(sprintDayNumber("2026-12-01", "2026-12-01")).toBe(1);
    expect(sprintDayNumber("2026-12-01", "2026-12-14")).toBe(14);
    expect(sprintDayNumber("2026-12-01", "2026-11-30")).toBe(0);
    expect(sprintDate("2026-12-01", 14)).toBe("2026-12-14");
  });

  it("requires two rooms and a 20% D7 return for each captain", () => {
    expect(captainResult(captain(2, 40, 8)).pass).toBe(true);
    expect(captainResult(captain(1, 40, 8)).pass).toBe(false);
    expect(captainResult(captain(2, 40, 7)).pass).toBe(false);
    expect(captainResult(captain(2, 0, 0)).rate).toBeNull();
  });

  it("holds the gate verdict until D7 can be measured", () => {
    expect(gateVerdict([captain(2, 40, 8), captain(2, 30, 6)], 14).verdict).toBe("Go");
    expect(gateVerdict([captain(1, 40, 3), captain(0, 0, 0)], 16).verdict).toBe("Awaiting data");
    expect(gateVerdict([captain(1, 40, 3), captain(1, 30, 2)], 14).verdict).toBe("Too early");
    expect(gateVerdict([captain(2, 40, 3), captain(2, 30, 2)], 15).verdict).toBe("No-go");
  });

  it("generates a sample that reads as day nine with spend under plan", () => {
    const sample = sampleSprint("2026-12-10");
    expect(sprintDayNumber(sample.start, "2026-12-10")).toBe(9);
    expect(sprintTotals(sample)).toMatchObject({ done: 8, blocked: 0, spent: 390, planned: 600 });
    expect(gateVerdict(sample.captains, 9).verdict).toBe("Too early");
  });
});
