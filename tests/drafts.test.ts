import { beforeEach, describe, expect, it } from "vitest";
import { createDraft } from "@/services/report-service";
import { addClient, addCommit, addProject } from "./fakes/data";
import { store } from "./fakes/repositories";

describe("writing this week's draft", () => {
  beforeEach(() => {
    addClient("acme");
    addProject("shop", "acme");
  });

  it("makes one point of every commit, from its first line", async () => {
    addCommit("shop", "fix payment timeout\n\nThe bank answers slowly.");
    addCommit("shop", "export orders");
    await createDraft("acme");

    expect(store.reports).toHaveLength(1);
    expect(store.reports[0]).toMatchObject({
      weekStart: "2026-12-28",
      status: "draft",
      shareToken: null,
      content: { summary: "", sections: [{ title: "shop", items: ["fix payment timeout", "export orders"] }] },
    });
  });

  it("uses only the repositories that go into reports", async () => {
    addProject("experiments", "acme", false);
    addCommit("shop", "fix payment timeout");
    addCommit("experiments", "try something");
    await createDraft("acme");

    expect(store.reports[0].content.sections.map(({ title }) => title)).toEqual(["shop"]);
  });

  it("leaves out commits from earlier weeks", async () => {
    addCommit("shop", "old work", "2026-12-27T23:59:59Z");

    expect(await createDraft("acme")).toHaveProperty("error");
    expect(store.reports).toEqual([]);
  });

  it("keeps the draft that already exists", async () => {
    addCommit("shop", "fix payment timeout");
    const first = await createDraft("acme");
    addCommit("shop", "export orders");
    const second = await createDraft("acme");

    expect(second).toEqual(first);
    expect(store.reports).toHaveLength(1);
    expect(store.reports[0].content.sections[0].items).toEqual(["fix payment timeout"]);
  });

  it("refuses the client of another user", async () => {
    addClient("bens-client", "ben");
    addProject("bens-shop", "bens-client");
    addCommit("bens-shop", "secret work");

    expect(await createDraft("bens-client")).toEqual({ error: "Client not found." });
    expect(store.reports).toEqual([]);
  });
});
