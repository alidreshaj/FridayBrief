import { describe, expect, it } from "vitest";
import { writeScheduledDrafts } from "@/services/scheduled-drafts";
import { addClient, addProject, addUser } from "./fakes/data";
import { onGitHub } from "./fakes/github";
import { store } from "./fakes/repositories";

const nothing = { users: 0, created: 0, alreadyWritten: 0, withoutCommits: 0, failed: 0 };
const friday17 = new Date("2027-01-01T17:20:00Z");

/** A user with one client and one repository that has a commit. */
function addWorkingUser(name: string, schedule: Parameters<typeof addUser>[1]) {
  addUser(name, schedule);
  addClient(`${name}-client`, name);
  addProject(`${name}/shop`, `${name}-client`);
  onGitHub(`${name}/shop`, ["fix payment timeout"]);
}

describe("the scheduled job", () => {
  it("writes drafts only for users who chose this hour", async () => {
    addWorkingUser("ana", { day: 5, hour: 17 });
    addWorkingUser("ben", { day: 5, hour: 18 });
    addWorkingUser("cleo", { day: 6, hour: 17 });
    addWorkingUser("dan", { day: 5, hour: 17, enabled: false });

    expect(await writeScheduledDrafts(friday17)).toEqual({ ...nothing, users: 1, created: 1 });
    expect(store.reports.map(({ clientId }) => clientId)).toEqual(["ana-client"]);
  });

  it("changes nothing when it is called twice", async () => {
    addWorkingUser("ana", {});
    await writeScheduledDrafts(friday17);
    const before = structuredClone(store.reports);

    expect(await writeScheduledDrafts(friday17)).toEqual({ ...nothing, users: 1, alreadyWritten: 1 });
    expect(store.reports).toEqual(before);
  });

  it("uses the week of the user, not of UTC", async () => {
    addWorkingUser("ana", { day: 7, hour: 23, timeZone: "America/New_York" });
    // In UTC the next week has already started.
    await writeScheduledDrafts(new Date("2027-01-04T04:10:00Z"));

    expect(store.reports.map(({ weekStart }) => weekStart)).toEqual(["2026-12-28"]);
  });

  it("writes no draft when a repository could not be read, because work would be missing", async () => {
    addWorkingUser("ana", {});
    addProject("ana/not-allowed", "ana-client");

    expect(await writeScheduledDrafts(friday17)).toEqual({ ...nothing, users: 1, failed: 1 });
    expect(store.reports).toEqual([]);
  });

  it("ignores a repository that does not go into reports, even if it cannot be read", async () => {
    addWorkingUser("ana", {});
    addProject("ana/not-allowed", "ana-client", false);

    expect(await writeScheduledDrafts(friday17)).toEqual({ ...nothing, users: 1, created: 1 });
  });

  it("goes on with the next user when one fails", async () => {
    // This one has a schedule, but no longer exists.
    store.schedules.set("gone", { enabled: true, day: 5, hour: 17, timeZone: "UTC" });
    addWorkingUser("ana", {});

    expect(await writeScheduledDrafts(friday17)).toEqual({ ...nothing, users: 2, created: 1, failed: 1 });
  });
});
