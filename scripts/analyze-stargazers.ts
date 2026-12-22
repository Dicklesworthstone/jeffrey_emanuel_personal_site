#!/usr/bin/env bun
/**
 * Finds the well-known developers who starred Jeffrey's repositories.
 *
 * Usage (about 4 minutes):
 *   GITHUB_TOKEN=$(gh auth token) bun run scripts/analyze-stargazers.ts
 *
 * Reads every stargazer of every public repository with MIN_REPO_STARS or more
 * and writes lib/data/stargazer-intelligence.json. If a request keeps failing,
 * it stops and leaves the old file alone.
 *
 * The site only shows people listed in `stargazersKnownFor` (lib/content.ts).
 * The run ends by naming the notable people who aren't listed yet, then others
 * whose bio says they made or run something.
 */

import { Octokit } from "@octokit/rest";
import { writeFileSync } from "node:fs";
import { stargazersKnownFor } from "../lib/content";
import { siteConfig } from "../lib/site-config";
import type { StargazerIntelligence } from "../lib/stargazer-types";

const OUTPUT_FILE = "lib/data/stargazer-intelligence.json";
const OWNER = siteConfig.social.github.split("/").pop()!;
const MIN_REPO_STARS = 50;

/** Someone counts as notable with either of these. */
const NOTABLE_FOLLOWERS = 5_000;
const NOTABLE_OWN_STARS = 30_000;
/** Below this, someone's own repositories and bio are only looked up if the site already lists them. */
const MIN_FOLLOWERS = 150;
/** Founders and maintainers often miss both bars, because their work belongs to an organization. Their bios say so. */
const NOTABLE_BIO = /creat(or|ed)|founde[rd]|author|maintain|ceo\b|cto\b|core (dev|team)/i;

const PARALLEL = 8;
const PROFILE_BATCH = 20;
const ATTEMPTS = 4;

const REPOS_QUERY = `query ($owner: String!) {
  repositoryOwner(login: $owner) {
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: {field: STARGAZERS, direction: DESC}) {
      nodes { name stargazerCount }
    }
  }
}`;

const STARGAZERS_QUERY = `query ($owner: String!, $repo: String!, $cursor: String) {
  repository(owner: $owner, name: $repo) {
    stargazers(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { id login name avatarUrl(size: 96) followers { totalCount } }
    }
  }
}`;

// Separate, because asking for it with the stargazers makes GitHub time out.
const PROFILES_QUERY = `query ($ids: [ID!]!) {
  nodes(ids: $ids) {
    ... on User {
      login
      bio
      following { totalCount }
      repositories(first: 5, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
        nodes { name stargazerCount }
      }
    }
  }
}`;

type Count = { totalCount: number };
type Repo = { name: string; stargazerCount: number };
type User = { id: string; login: string; name: string | null; avatarUrl: string; followers: Count };
type Profile = { login: string; bio: string | null; following: Count; repositories: { nodes: Repo[] } };
type StargazersPage = {
  repository: {
    stargazers: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: User[] };
  };
};

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error("Set GITHUB_TOKEN, for example: GITHUB_TOKEN=$(gh auth token)");
  process.exit(1);
}
const { graphql } = new Octokit({ auth: token });

async function query<T>(text: string, variables: Record<string, unknown>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await graphql<T>(text, variables);
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 5_000));
    }
  }
}

/** Runs `work` on every item, PARALLEL at a time. */
async function forEachParallel<T>(items: T[], work: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
    })
  );
}

async function fetchStargazers(repo: string): Promise<User[]> {
  const users: User[] = [];
  let cursor: string | null = null;
  do {
    const page: StargazersPage = await query<StargazersPage>(STARGAZERS_QUERY, { owner: OWNER, repo, cursor });
    const { nodes, pageInfo } = page.repository.stargazers;
    users.push(...nodes);
    cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (cursor);
  return users;
}

/** How many times over the bar someone is. 1 or more is notable. */
function prominence(user: User, profile: Profile): number {
  // Follow-for-follow accounts collect followers without being known for anything.
  const followers = profile.following.totalCount * 2 > user.followers.totalCount ? 0 : user.followers.totalCount;
  const ownStars = profile.repositories.nodes.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  return Math.max(followers / NOTABLE_FOLLOWERS, ownStars / NOTABLE_OWN_STARS);
}

async function main() {
  const { repositoryOwner } = await query<{ repositoryOwner: { repositories: { nodes: Repo[] } } }>(REPOS_QUERY, {
    owner: OWNER,
  });
  const repos = repositoryOwner.repositories.nodes
    .filter((repo) => repo.stargazerCount >= MIN_REPO_STARS)
    .map((repo) => repo.name);
  console.log(`Reading the stargazers of ${repos.length} repositories...`);

  const everyone = new Map<string, { user: User; reposStarred: string[] }>();
  const repoTotals: Record<string, number> = {};
  await forEachParallel(repos, async (repo) => {
    const users = await fetchStargazers(repo);
    repoTotals[repo] = users.length;
    console.log(`  ${repo}: ${users.length}`);
    for (const user of users) {
      const seen = everyone.get(user.login);
      if (seen) seen.reposStarred.push(repo);
      else everyone.set(user.login, { user, reposStarred: [repo] });
    }
  });

  const isListed = (user: User) => user.login in stargazersKnownFor;
  const candidates = [...everyone.values()].filter(
    ({ user }) => user.followers.totalCount >= MIN_FOLLOWERS || isListed(user)
  );
  console.log(`${everyone.size} people. Looking closer at ${candidates.length}...`);
  const profiles = new Map<string, Profile>();
  const batches = Array.from({ length: Math.ceil(candidates.length / PROFILE_BATCH) }, (_, i) =>
    candidates.slice(i * PROFILE_BATCH, (i + 1) * PROFILE_BATCH).map(({ user }) => user.id)
  );
  await forEachParallel(batches, async (ids) => {
    const { nodes } = await query<{ nodes: (Profile | null)[] }>(PROFILES_QUERY, { ids });
    for (const profile of nodes) if (profile) profiles.set(profile.login, profile);
  });

  const ranked = candidates
    .flatMap(({ user, reposStarred }) => {
      const profile = profiles.get(user.login);
      return profile ? [{ user, profile, reposStarred, score: prominence(user, profile) }] : [];
    })
    .sort((a, b) => b.score - a.score);
  const notable = ranked.filter(({ user, score }) => score >= 1 || isListed(user));
  if (notable.length === 0) throw new Error("Found nobody notable, which can't be right. Kept the old file.");

  const intelligence: StargazerIntelligence = {
    totalUniqueStargazers: everyone.size,
    repoTotals: Object.fromEntries(repos.map((repo) => [repo, repoTotals[repo]])),
    people: notable.map(({ user, reposStarred }) => ({
      login: user.login,
      name: user.name?.trim() || user.login,
      avatarUrl: user.avatarUrl,
      reposStarred: reposStarred.sort(),
    })),
    lastUpdated: new Date().toISOString(),
  };
  writeFileSync(OUTPUT_FILE, `${JSON.stringify(intelligence, null, 2)}\n`);
  console.log(`Wrote ${OUTPUT_FILE}: ${notable.length} notable people.`);

  const missing = Object.keys(stargazersKnownFor).filter((login) => !notable.some(({ user }) => user.login === login));
  if (missing.length > 0) console.log(`\nListed, but no star found, so not shown: ${missing.join(", ")}`);

  const unlisted = notable.filter(({ user }) => !isListed(user));
  if (unlisted.length > 0) console.log("\nNot in stargazersKnownFor, so not shown on the site:");
  for (const { user, profile } of unlisted) {
    const best = profile.repositories.nodes.slice(0, 3).map((repo) => `${repo.name} (${repo.stargazerCount})`);
    console.log(`  ${user.login}, ${user.name ?? "no name"}, ${user.followers.totalCount} followers: ${best.join(", ")}`);
  }

  console.log("\nWorth a look, going by their bio:");
  for (const { user, profile, score } of ranked) {
    if (score >= 1 || isListed(user) || !NOTABLE_BIO.test(profile.bio ?? "")) continue;
    console.log(`  ${user.login}, ${user.name ?? "no name"}: ${profile.bio?.replace(/\s+/g, " ").trim()}`);
  }
}

main().catch((error) => {
  console.error("Failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
