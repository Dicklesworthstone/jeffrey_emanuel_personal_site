/**
 * Build-time stats updater
 *
 * This script fetches live stats and updates them at build time.
 * Run with: bun run scripts/update-stats.ts
 *
 * Stats sources:
 * - GitHub stars: Fetched from GitHub API (free, no auth needed for public repos). Sets the
 *   hero total and every project card's "N stars" badge whose href is one of the user's repos.
 * - GitHub contributions: The hero's activity chart (`contributionYear`), from the GraphQL API,
 *   which needs a token: GITHUB_TOKEN=$(gh auth token) bun run update-stats
 * - Building now: The homepage's two-week commit list (`buildingNow`), copied from the table
 *   the public GitHub profile README generates for itself.
 * - Twitter followers: Read from TWITTER_FOLLOWERS env var (API requires paid access)
 *
 * Environment variables:
 * - GITHUB_TOKEN: Any token; without one the contribution chart is left as it is
 * - TWITTER_FOLLOWERS: Override Twitter follower count (e.g., "29K+")
 * - GITHUB_STARS: Override GitHub stars count (e.g., "10K+")
 * - SKIP_STATS_UPDATE: Set to "true" to skip stats fetching
 */

import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const CONTENT_FILE = join(process.cwd(), "lib/content.ts");

function getGitHubUsername(): string {
  try {
    const content = readFileSync(join(process.cwd(), "lib/site-config.ts"), "utf-8");
    // Match github: "https://github.com/Username"
    // Handles single/double quotes and whitespace
    const match = content.match(/github:\s*["']https:\/\/github\.com\/([^"']+)["']/);
    if (match && match[1]) {
      console.log(`Detected GitHub username: ${match[1]}`);
      return match[1];
    }
  } catch (e) {
    console.warn("Could not read lib/site-config.ts to extract username:", e);
  }
  console.warn("Could not extract GitHub username from lib/site-config.ts, using fallback.");
  return "Dicklesworthstone";
}

const GITHUB_USERNAME = getGitHubUsername();

interface RepoData {
  name: string;
  stargazers_count: number;
  fork: boolean;
}

interface StarData {
  total: string;
  /** Lowercased repo name -> live star count, for the project cards' "N stars" badges. */
  byRepo: Map<string, number>;
}

async function fetchGitHubStars(): Promise<StarData | null> {
  try {
    console.log("Fetching GitHub stars...");

    // Fetch all repos (paginated)
    let page = 1;
    let totalStars = 0;
    let hasMore = true;
    const byRepo = new Map<string, number>();

    while (hasMore) {
      const response = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&page=${page}`,
        {
          headers: {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "jeffreyemanuel.com-stats-updater",
            ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
          },
        }
      );

      if (!response.ok) {
        console.error(`GitHub API error: ${response.status}`);
        return null;
      }

      const repos: RepoData[] = await response.json();

      if (repos.length === 0) {
        hasMore = false;
      } else {
        // Only count non-forked repos
        for (const repo of repos.filter((r) => !r.fork)) {
          totalStars += repo.stargazers_count;
          byRepo.set(repo.name.toLowerCase(), repo.stargazers_count);
        }
        page++;
      }
    }

    console.log(`Total GitHub stars: ${totalStars}`);

    // Round down: the value carries a "+", so rounding up (34,560 -> "34.6K+") would overstate it.
    if (totalStars >= 1000) {
      const formatted = (Math.floor(totalStars / 100) / 10).toFixed(1).replace(/\.0$/, "");
      return { total: `${formatted}K+`, byRepo };
    }
    return { total: `${totalStars}+`, byRepo };
  } catch (error) {
    console.error("Error fetching GitHub stars:", error);
    return null;
  }
}

interface ContributionYear {
  start: string;
  end: string;
  total: number;
  daily: number[];
}

async function fetchContributionYear(): Promise<ContributionYear | null> {
  if (!process.env.GITHUB_TOKEN) {
    console.warn("GITHUB_TOKEN not set: leaving the contribution chart as it is.");
    return null;
  }
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "jeffreyemanuel.com-stats-updater",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
      body: JSON.stringify({
        query: `query ($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
        totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
        variables: { login: GITHUB_USERNAME },
      }),
    });
    if (!response.ok) {
      console.error(`GitHub GraphQL error: ${response.status}`);
      return null;
    }
    const { data } = await response.json();
    const calendar = data?.user?.contributionsCollection?.contributionCalendar;
    const days: { date: string; contributionCount: number }[] =
      calendar?.weeks.flatMap((week: { contributionDays: unknown[] }) => week.contributionDays) ?? [];
    const daily = days.map((day) => day.contributionCount);
    const total = daily.reduce((sum, count) => sum + count, 0);
    if (days.length < 365 || total !== calendar.totalContributions) {
      console.error(`Contribution calendar looks incomplete (${days.length} days, ${total} total); skipping it.`);
      return null;
    }
    return { start: days[0].date, end: days[days.length - 1].date, total, daily };
  } catch (error) {
    // One source failing shouldn't stop the others from being written.
    console.error("Error fetching the contribution calendar:", error);
    return null;
  }
}

function updateContributionYear(content: string, year: ContributionYear): string {
  const rows: string[] = [];
  let row = "   ";
  for (const count of year.daily) {
    if (row.length + `${count}`.length + 2 > 120) {
      rows.push(row);
      row = "   ";
    }
    row += ` ${count},`;
  }
  rows.push(row);
  const block = `export const contributionYear = {
  start: "${year.start}",
  end: "${year.end}",
  total: ${year.total.toLocaleString("en-US").replaceAll(",", "_")},
  daily: [
${rows.join("\n")}
  ],
};`;
  const blockRegex = /export const contributionYear = \{[\s\S]*?\n\};/;
  if (!blockRegex.test(content)) {
    console.error("Could not find contributionYear in the content file.");
    return content;
  }
  console.log(`Updated contributions: ${year.total} from ${year.start} to ${year.end}`);
  return content.replace(blockRegex, () => block);
}

interface BuildingNow {
  end: string;
  projects: { name: string; href: string; commits: number; linesAdded: number }[];
}

/** Parse the auto-generated "building now" table out of the GitHub profile README. */
function parseBuildingNow(readme: string): BuildingNow | null {
  const block = readme.match(/<!-- BEGIN AUTO-BUILDING-NOW -->([\s\S]*?)<!-- END AUTO-BUILDING-NOW -->/)?.[1];
  const endText = block?.match(/days to ([A-Z][a-z]{2} \d{1,2}, \d{4})/)?.[1];
  const end = endText ? new Date(`${endText} UTC`) : undefined;
  if (!block || !end || Number.isNaN(end.getTime())) return null;

  const number = (text: string) => Number(text.replaceAll(",", ""));
  const row = /^\| \[\*\*(.+?)\*\*\]\((https:\/\/github\.com\/[^)]+)\).*?\| ([\d,]+) commits?<br>\+([\d,]+) /gm;
  const projects = [...block.matchAll(row)]
    .map(([, name, href, commits, lines]) => ({ name, href, commits: number(commits), linesAdded: number(lines) }))
    .sort((a, b) => b.commits - a.commits);
  return projects.length > 0 ? { end: end.toISOString().slice(0, 10), projects } : null;
}

async function fetchBuildingNow(): Promise<BuildingNow | null> {
  try {
    const response = await fetch(
      `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_USERNAME}/HEAD/README.md`,
      { headers: { "User-Agent": "jeffreyemanuel.com-stats-updater" } }
    );
    const parsed = response.ok ? parseBuildingNow(await response.text()) : null;
    if (!parsed) console.error(`No "building now" table in the profile README (HTTP ${response.status}); skipping it.`);
    return parsed;
  } catch (error) {
    console.error("Error fetching the profile README:", error);
    return null;
  }
}

function updateBuildingNow(content: string, { end, projects }: BuildingNow): string {
  const rows = projects.map(
    ({ name, href, commits, linesAdded }) =>
      `    { name: ${JSON.stringify(name)}, href: ${JSON.stringify(href)}, commits: ${commits}, linesAdded: ${linesAdded} },`
  );
  const blockRegex = /export const buildingNow = \{[\s\S]*?\n\};/;
  if (!blockRegex.test(content)) {
    console.error("Could not find buildingNow in the content file.");
    return content;
  }
  console.log(`Updated building now: ${projects.length} projects, two weeks to ${end}`);
  return content.replace(
    blockRegex,
    () => `export const buildingNow = {\n  end: "${end}",\n  projects: [\n${rows.join("\n")}\n  ],\n};`
  );
}

interface Stats {
  buildingNow?: BuildingNow;
  contributionYear?: ContributionYear;
  githubStars?: string;
  twitterFollowers?: string;
  repoStars?: Map<string, number>;
}

/**
 * Rewrite each project card's `badge: "N stars"` from the live count of the repo in the
 * `href` that follows it. Cards linking elsewhere, or to a repo the API did not return
 * (private or renamed), keep their badge and are listed so they can be fixed by hand.
 */
function updateRepoStarBadges(content: string, repoStars: Map<string, number>): string {
  const user = GITHUB_USERNAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const badgeRegex = new RegExp(
    `(badge:\\s*)(["'])[\\d,]+\\+? stars\\2(,\\s*href:\\s*["']https://github\\.com/${user}/([^"'/#?]+))`,
    "gi",
  );
  let changed = 0;
  const unmatched: string[] = [];
  const next = content.replace(badgeRegex, (whole, prefix, quote, rest, repo: string) => {
    const stars = repoStars.get(repo.toLowerCase());
    if (stars === undefined) {
      unmatched.push(repo);
      return whole;
    }
    const replacement = `${prefix}${quote}${stars.toLocaleString("en-US")} stars${quote}${rest}`;
    if (replacement !== whole) changed++;
    return replacement;
  });
  console.log(`Updated ${changed} project star badges`);
  if (unmatched.length) {
    console.warn(`No live star count for: ${unmatched.join(", ")} (private, renamed, or deleted?)`);
  }
  return next;
}

function updateContentFile(stats: Stats) {
  const original = readFileSync(CONTENT_FILE, "utf-8");
  let content = original;
  let updated = false;

  if (stats.repoStars) {
    content = updateRepoStarBadges(content, stats.repoStars);
    updated = content !== original;
  }

  if (stats.contributionYear) {
    content = updateContributionYear(content, stats.contributionYear);
    updated = content !== original;
  }

  if (stats.buildingNow) {
    content = updateBuildingNow(content, stats.buildingNow);
    updated = content !== original;
  }

  if (stats.githubStars) {
    // Match label: "GitHub Stars" ... value: "16K+", asOf: "Dec 2026" (robust to quotes)
    const githubRegex =
      /(label:\s*["']GitHub Stars["'],\s*value:\s*)(["'])[^"']+\2(,\s*asOf:\s*)(["'])[^"']+\4/;
    if (githubRegex.test(content)) {
      const month = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
      content = content.replace(githubRegex, `$1$2${stats.githubStars}$2$3$4${month}$4`);
      console.log(`Updated GitHub Stars to: ${stats.githubStars}`);
      updated = true;
    }
  }

  if (stats.twitterFollowers) {
    // Match label: "Audience on X" ... value: "29K+" (robust to quotes)
    const twitterRegex = /(label:\s*["']Audience on X["'],[\s\S]*?value:\s*)(["'])[^"']+\2/;
    if (twitterRegex.test(content)) {
      content = content.replace(twitterRegex, `$1$2${stats.twitterFollowers}$2`);
      console.log(`Updated Twitter followers to: ${stats.twitterFollowers}`);
      updated = true;
    }
  }

  if (updated) {
    writeFileSync(CONTENT_FILE, content);
    console.log("Content file updated successfully!");
  } else {
    console.log("No updates made to content file.");
  }
}

async function main() {
  if (process.env.SKIP_STATS_UPDATE === "true") {
    console.log("Skipping stats update (SKIP_STATS_UPDATE=true)");
    return;
  }

  console.log("Starting stats update...\n");

  const stats: Stats = {};

  // GitHub stars - fetch from API (the per-project badges always need it) or use env var
  const [fetchedStars, contributionYear, buildingNow] = await Promise.all([
    fetchGitHubStars(),
    fetchContributionYear(),
    fetchBuildingNow(),
  ]);
  if (buildingNow) {
    stats.buildingNow = buildingNow;
  }
  if (fetchedStars) {
    stats.repoStars = fetchedStars.byRepo;
  }
  if (contributionYear) {
    stats.contributionYear = contributionYear;
  }
  if (process.env.GITHUB_STARS) {
    stats.githubStars = process.env.GITHUB_STARS;
    console.log(`Using GITHUB_STARS env var: ${stats.githubStars}`);
  } else if (fetchedStars) {
    stats.githubStars = fetchedStars.total;
  }

  // Twitter followers - env var only (API requires paid access)
  if (process.env.TWITTER_FOLLOWERS) {
    stats.twitterFollowers = process.env.TWITTER_FOLLOWERS;
    console.log(`Using TWITTER_FOLLOWERS env var: ${stats.twitterFollowers}`);
  }

  // Update the content file
  if (stats.githubStars || stats.twitterFollowers || stats.repoStars || stats.contributionYear || stats.buildingNow) {
    updateContentFile(stats);
  } else {
    console.log("No stats to update.");
  }

  console.log("\nStats update complete!");
}

main().catch(console.error);
