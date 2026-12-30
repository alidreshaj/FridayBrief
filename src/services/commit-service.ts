import { listCommits, type GitHubCommit } from "@/integrations/github";
import { commitRepository, userRepository } from "@/repositories";
import type { Repositories } from "@/repositories/interfaces";
import type { Project, User } from "@/types/models";
import { listClients } from "./client-service";
import { getCurrentUserId } from "./current-user";
import { startOfWeek } from "./week";

export type CommitUpdate = {
  /** How many commits were not saved before. */
  added: number;
  /** One message for each repository that could not be read. */
  errors: string[];
};

/** Copies this week's commits from GitHub into the database, for every repository that goes into reports. */
export async function updateWeekCommits(): Promise<CommitUpdate> {
  const monday = startOfWeek(new Date());
  const linked = (await listClients()).flatMap((client) => client.projects);
  if (linked.length === 0) return { added: 0, errors: ["Link a repository to a client first."] };
  const projects = linked.filter((project) => project.inReports);
  if (projects.length === 0) return { added: 0, errors: ["Choose a repository for reports under Clients first."] };

  const user = await userRepository.findById(await getCurrentUserId());
  if (!user) return { added: 0, errors: ["User not found."] };

  // One repository that fails must not stop the others.
  const results = await Promise.all(
    projects.map((project) => updateProjectCommits(project, user, monday, { commitRepository })),
  );
  return {
    added: results.reduce((sum, { added }) => sum + added, 0),
    errors: results.flatMap(({ error }) => error ?? []),
  };
}

/** Copies the user's own commits in one repository. The caller chooses the repositories to save with. */
export async function updateProjectCommits(
  project: Project,
  user: User,
  since: Date,
  { commitRepository }: Pick<Repositories, "commitRepository">,
): Promise<{ added: number; error?: string }> {
  let result: GitHubCommits;
  try {
    result = await readGitHubCommits(project.repoName, user, since);
  } catch (error) {
    console.error(error);
    return { added: 0, error: `Could not reach GitHub for ${project.repoName}. Try again in a moment.` };
  }
  if (result.error !== undefined) return { added: 0, error: result.error };

  const added = await commitRepository.addNew(
    result.commits.map((commit) => ({ ...commit, id: crypto.randomUUID(), projectId: project.id })),
  );
  return { added };
}

type GitHubCommits = { commits: GitHubCommit[]; error?: undefined } | { error: string };

/**
 * Reads the user's own commits in a repository, straight from GitHub.
 * `repoName` is "owner/name", or only "name" for a repository in the user's own account.
 */
async function readGitHubCommits(repoName: string, user: User, since: Date): Promise<GitHubCommits> {
  // The name GitHub confirmed at sign-up. It comes from the database, where users cannot change it.
  const { githubUsername } = user;
  const parts = repoName.split("/");
  const [owner, repo] = parts.length === 1 ? [githubUsername, parts[0]] : parts;
  // The app can read every account that installed it, so without this check
  // a user could read the private repositories of someone else.
  if (parts.length > 2 || owner.toLowerCase() !== githubUsername.toLowerCase()) {
    return { error: `${repoName} is not in your GitHub account.` };
  }

  const commits = await listCommits(owner, repo, githubUsername, since);
  if (!commits) return { error: `FridayBrief may not read ${repoName}. Check the name and allow it on GitHub.` };
  return { commits };
}
