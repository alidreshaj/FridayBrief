import { describe, expect, it } from "vitest";
import { startOfWeek } from "@/services/week";
import { nextScheduledDate, readLocalTime } from "@/types/schedule";

describe("the start of a week", () => {
  it.each([
    ["Monday itself", "2026-12-28T00:00:00Z", "2026-12-28"],
    ["Sunday belongs to the week before it", "2027-01-03T23:59:59Z", "2026-12-28"],
    ["a week that crosses the new year", "2027-01-01T12:00:00Z", "2026-12-28"],
  ])("%s", (_, date, monday) => {
    expect(startOfWeek(new Date(date)).toISOString()).toBe(`${monday}T00:00:00.000Z`);
  });
});

describe("the local time of a user", () => {
  it("can be another day than in UTC", () => {
    const local = readLocalTime(new Date("2027-01-04T04:10:00Z"), "America/New_York");
    expect(local).toEqual({ date: new Date("2027-01-03T00:00:00Z"), day: 7, hour: 23 });
  });

  it("follows summer time", () => {
    expect(readLocalTime(new Date("2026-01-02T16:00:00Z"), "Europe/Berlin").hour).toBe(17);
    expect(readLocalTime(new Date("2026-07-03T15:00:00Z"), "Europe/Berlin").hour).toBe(17);
  });

  it("reads midnight as 0, not 24", () => {
    expect(readLocalTime(new Date("2027-01-01T00:00:00Z"), "UTC").hour).toBe(0);
  });
});

describe("the next drafts", () => {
  const friday17 = { day: 5, hour: 17, timeZone: "UTC" };

  it.each([
    ["later this week", "2026-12-30T10:00:00Z", "2027-01-01"],
    ["later today", "2027-01-01T16:59:00Z", "2027-01-01"],
    ["next week, once the hour has started", "2027-01-01T17:00:00Z", "2027-01-08"],
  ])("%s", (_, now, date) => {
    expect(nextScheduledDate(friday17, new Date(now))).toBe(date);
  });
});
