import type { GitHubCommit, listCommits as realListCommits } from "@/integrations/github";

/** What GitHub answers for each "owner/name": its commits, or an error when it cannot be reached. */
const answers = new Map<string, GitHubCommit[] | Error>();
/** Every repository that was asked for, in order. */
export const requestedRepositories: string[] = [];

export function resetGitHub() {
  answers.clear();
  requestedRepositories.length = 0;
}

export function onGitHub(repository: string, answer: string[] | Error) {
  answers.set(
    repository,
    answer instanceof Error
      ? answer
      : answer.map((message, index) => ({
          sha: `${repository}#${index}`,
          message,
          committedAt: "2026-12-29T09:00:00Z",
        })),
  );
}

/** Like the real one, returns null for a repository that the app may not read. */
export const listCommits: typeof realListCommits = async (owner, repo) => {
  requestedRepositories.push(`${owner}/${repo}`);
  const answer = answers.get(`${owner}/${repo}`);
  if (answer instanceof Error) throw answer;
  return answer ?? null;
};
