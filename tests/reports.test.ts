import { beforeEach, describe, expect, it } from "vitest";
import { approveReport, getReport, isLinkExpired, reopenReport, updateReport } from "@/services/report-service";
import { addClient, addReport } from "./fakes/data";
import { store } from "./fakes/repositories";

beforeEach(() => addClient("acme"));

describe("approving a report", () => {
  it("creates a link that works for 30 days", async () => {
    addReport("report", "acme");

    expect(await approveReport("report")).toBeNull();
    const [report] = store.reports;
    expect(report.status).toBe("approved");
    expect(report.shareToken).toMatch(/^[0-9a-f-]{36}$/);
    expect(report.expiresAt).toBe("2027-01-29T10:00:00.000Z");
  });

  it("refuses a report without a summary", async () => {
    addReport("report", "acme", { content: { summary: "", sections: [{ title: "shop", items: ["Done."] }] } });

    expect(await approveReport("report")).toHaveProperty("summary");
    expect(store.reports[0]).toMatchObject({ status: "draft", shareToken: null });
  });

  it("refuses a report with an empty section, and says which one", async () => {
    const sections = [
      { title: "shop", items: ["Done."] },
      { title: "admin", items: [] },
    ];
    addReport("report", "acme", { content: { summary: "A good week.", sections } });

    expect((await approveReport("report"))?.sections).toEqual([null, "Add at least one point for admin."]);
    expect(store.reports[0].status).toBe("draft");
  });
});

describe("editing a report", () => {
  it("saves a draft without empty points", async () => {
    addReport("report", "acme");

    expect(await updateReport("report", " New summary ", [[" One ", "", "Two"]])).toBeNull();
    expect(store.reports[0].content).toEqual({
      summary: "New summary",
      sections: [{ title: "shop", items: ["One", "Two"] }],
    });
  });

  it("does not change an approved report", async () => {
    addReport("report", "acme", { status: "approved", shareToken: "link" });

    expect(await updateReport("report", "Changed", [["Changed"]])).toMatch(/approved/);
    expect(store.reports[0].content.summary).toBe("A good week.");
  });

  it("takes the link away when an approved report is opened again", async () => {
    addReport("report", "acme", { status: "approved", shareToken: "link", expiresAt: "2027-01-29T10:00:00Z" });
    await reopenReport("report");

    expect(store.reports[0]).toMatchObject({ status: "draft", shareToken: null, expiresAt: null });
  });
});

describe("the report of another user", () => {
  beforeEach(() => {
    addClient("bens-client", "ben");
    addReport("bens-report", "bens-client");
  });

  it("cannot be opened, changed or approved", async () => {
    const before = structuredClone(store.reports);

    expect(await getReport("bens-report")).toBeNull();
    expect(await updateReport("bens-report", "Changed", [["Changed"]])).toBe("Report not found.");
    expect(await approveReport("bens-report")).toEqual({ message: "Report not found." });
    expect(store.reports).toEqual(before);
  });

  it("cannot be opened for editing again", async () => {
    store.reports[0] = { ...store.reports[0], status: "approved", shareToken: "link" };
    await reopenReport("bens-report");

    expect(store.reports[0]).toMatchObject({ status: "approved", shareToken: "link" });
  });
});

it("a link expires at its exact time", () => {
  addReport("report", "acme", { status: "approved", expiresAt: "2026-12-30T10:00:00Z" });
  addReport("later", "acme", { status: "approved", expiresAt: "2026-12-30T10:00:01Z" });

  expect(store.reports.map(isLinkExpired)).toEqual([true, false]);
});
