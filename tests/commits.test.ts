import { beforeEach, describe, expect, it } from "vitest";
import { updateWeekCommits } from "@/services/commit-service";
import { addClient, addProject, addUser } from "./fakes/data";
import { onGitHub, requestedRepositories } from "./fakes/github";
import { store } from "./fakes/repositories";

describe("getting this week's commits", () => {
  beforeEach(() => {
    addUser("ana");
    addClient("acme");
  });

  it("saves each commit only once", async () => {
    addProject("ana/shop", "acme");
    onGitHub("ana/shop", ["fix payment timeout", "export orders"]);

    expect(await updateWeekCommits()).toEqual({ added: 2, errors: [] });
    expect(await updateWeekCommits()).toEqual({ added: 0, errors: [] });
    expect(store.commits).toHaveLength(2);
  });

  it("finds a repository without an owner in the user's own account", async () => {
    addProject("shop", "acme");
    onGitHub("ana/shop", ["fix payment timeout"]);

    expect(await updateWeekCommits()).toEqual({ added: 1, errors: [] });
  });

  it("never asks GitHub for a repository of someone else", async () => {
    addProject("ben/secret", "acme");
    onGitHub("ben/secret", ["secret work"]);

    expect(await updateWeekCommits()).toEqual({ added: 0, errors: ["ben/secret is not in your GitHub account."] });
    expect(requestedRepositories).toEqual([]);
  });

  it("goes on with the others when one repository fails", async () => {
    for (const name of ["ana/down", "ana/not-allowed", "ana/shop"]) addProject(name, "acme");
    onGitHub("ana/down", new Error("GitHub is down"));
    onGitHub("ana/shop", ["fix payment timeout"]);

    const { added, errors } = await updateWeekCommits();
    expect(added).toBe(1);
    expect(errors).toEqual([expect.stringContaining("ana/down"), expect.stringContaining("ana/not-allowed")]);
  });

  it("skips a repository that does not go into reports", async () => {
    addProject("ana/shop", "acme");
    addProject("ana/experiments", "acme", false);
    onGitHub("ana/shop", ["fix payment timeout"]);
    await updateWeekCommits();

    expect(requestedRepositories).toEqual(["ana/shop"]);
  });
});
