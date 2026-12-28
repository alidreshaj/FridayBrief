import { listCommits, type GitHubCommit } from "@/integrations/github";
import { userRepository } from "@/repositories";
import { getCurrentUserId } from "./current-user";

export type GitHubCommits = { commits: GitHubCommit[]; error?: undefined } | { error: string };

/**
 * Reads the current user's own commits in a repository, straight from GitHub.
 * `repoName` is "owner/name", or only "name" for a repository in the user's own account.
 */
export async function readGitHubCommits(repoName: string, since: Date): Promise<GitHubCommits> {
  // The name GitHub confirmed at sign-up. It comes from the database, where users cannot change it.
  const user = await userRepository.findById(await getCurrentUserId());
  if (!user) return { error: "User not found." };

  const parts = repoName.split("/");
  const [owner, repo] = parts.length === 1 ? [user.githubUsername, parts[0]] : parts;
  // The app can read every account that installed it, so without this check
  // a user could read the private repositories of someone else.
  if (parts.length > 2 || owner.toLowerCase() !== user.githubUsername.toLowerCase()) {
    return { error: `${repoName} is not in your GitHub account.` };
  }

  const commits = await listCommits(owner, repo, user.githubUsername, since);
  if (!commits) return { error: `FridayBrief may not read ${repoName}. Check the name and allow it on GitHub.` };
  return { commits };
}
