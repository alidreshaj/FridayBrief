import { createPrivateKey, sign } from "node:crypto";

// Reads commits as our GitHub App. The app can only read, and only the repositories
// that an account owner allowed on GitHub.

const API_URL = "https://api.github.com";
const PAGE_SIZE = 100;
const TIMEOUT_MS = 10_000;

export type GitHubCommit = {
  sha: string;
  /** The full message, which can have several lines. */
  message: string;
  committedAt: string;
};

/** The parts we use of each commit in GitHub's answer. */
type CommitResponse = {
  sha: string;
  commit: { message: string; committer: { date: string } };
  parents: unknown[];
};

/**
 * The commits of one author on the default branch, newest first.
 * Returns null when the app may not read the repository, or when it does not exist.
 */
export async function listCommits(
  owner: string,
  repo: string,
  author: string,
  since: Date,
): Promise<GitHubCommit[] | null> {
  const token = await createAccessToken(owner, repo);
  if (!token) return null;

  const commits: CommitResponse[] = [];
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({
      author,
      since: since.toISOString(),
      per_page: String(PAGE_SIZE),
      page: String(page),
    });
    const response = await callGitHub(`${repoPath(owner, repo)}/commits?${query}`, token);
    // GitHub answers 409 for a repository without any commits.
    if (response.status === 409) return [];
    const batch: CommitResponse[] = await readJson(response);
    commits.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  return commits
    // A merge commit has two parents. It only joins branches, so it says nothing about the work.
    .filter(({ parents }) => parents.length < 2)
    .map(({ sha, commit }) => ({ sha, message: commit.message, committedAt: commit.committer.date }));
}

/** Gets a token that reads this one repository and expires after an hour, or null if it is not allowed. */
async function createAccessToken(owner: string, repo: string): Promise<string | null> {
  const appToken = createAppToken();

  const installation = await callGitHub(`${repoPath(owner, repo)}/installation`, appToken);
  if (installation.status === 404) return null;
  const { id }: { id: number } = await readJson(installation);

  const response = await callGitHub(`/app/installations/${id}/access_tokens`, appToken, {
    repositories: [repo],
    permissions: { contents: "read" },
  });
  const { token }: { token: string } = await readJson(response);
  return token;
}

/** Proves to GitHub that we are the app: a short note (a JWT), signed with the private key. */
function createAppToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: "RS256", typ: "JWT" });
  // Starts a minute ago, in case our clock is slightly ahead of GitHub's.
  const payload = encode({ iss: process.env.GITHUB_APP_ID, iat: now - 60, exp: now + 5 * 60 });

  // The key is stored as base64, because it has several lines and .env.local wants one.
  const privateKey = createPrivateKey(Buffer.from(process.env.GITHUB_APP_PRIVATE_KEY!, "base64"));
  const signature = sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey);
  return `${header}.${payload}.${signature.toString("base64url")}`;
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function repoPath(owner: string, repo: string): string {
  return `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

/** Sends a POST when there is a body, otherwise a GET. */
function callGitHub(path: string, token: string, body?: object): Promise<Response> {
  return fetch(API_URL + path, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2026-03-10",
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/** Stops on an unexpected answer, so a failed read never looks like a week without commits. */
async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`GitHub request failed with status ${response.status}`);
  return response.json();
}
