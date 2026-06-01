import { logger } from "./logger";

export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  created_at: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
}

export interface GitHubProfile {
  user: GitHubUser;
  repos: GitHubRepo[];
}

export class GitHubNotFoundError extends Error {
  constructor(username: string) {
    super(`GitHub user "${username}" not found`);
    this.name = "GitHubNotFoundError";
  }
}

export class GitHubRateLimitError extends Error {
  constructor() {
    super("GitHub API rate limit exceeded. Try again later.");
    this.name = "GitHubRateLimitError";
  }
}

const GITHUB_API = "https://api.github.com";

function authHeaders(): Record<string, string> {
  const token = process.env["GITHUB_TOKEN"];
  return token
    ? { Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" }
    : {};
}

async function githubFetch(url: string): Promise<Response> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "roast-my-github/1.0",
      ...authHeaders(),
    },
  });
  return res;
}

export async function fetchGitHubProfile(username: string): Promise<GitHubProfile> {
  logger.debug({ username }, "Fetching GitHub profile");

  const userRes = await githubFetch(`${GITHUB_API}/users/${username}`);

  if (userRes.status === 404) {
    throw new GitHubNotFoundError(username);
  }

  if (
    userRes.status === 403 ||
    userRes.status === 429 ||
    userRes.headers.get("x-ratelimit-remaining") === "0"
  ) {
    throw new GitHubRateLimitError();
  }

  if (!userRes.ok) {
    throw new Error(`GitHub API error: ${userRes.status}`);
  }

  const user = (await userRes.json()) as GitHubUser;

  const reposRes = await githubFetch(
    `${GITHUB_API}/users/${username}/repos?per_page=100&sort=updated`,
  );

  if (
    reposRes.status === 403 ||
    reposRes.status === 429 ||
    reposRes.headers.get("x-ratelimit-remaining") === "0"
  ) {
    throw new GitHubRateLimitError();
  }

  if (!reposRes.ok) {
    throw new Error(`GitHub API error fetching repos: ${reposRes.status}`);
  }

  const allRepos = (await reposRes.json()) as GitHubRepo[];

  // Only original repos (not forks), sorted by stars
  const repos = allRepos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 30);

  logger.debug({ username, repoCount: repos.length }, "GitHub profile fetched");
  return { user, repos };
}
