import { siteConfig } from "@/lib/content";
import { formatStarCount } from "@/lib/format-stars";

export interface GitHubStats {
  /** Stars on every public repository that isn't a fork. */
  totalStars: number;
}

interface GitHubUser {
  public_repos: number;
}

/** One page of GitHub's repository search. */
interface RepoSearchPage {
  /** GitHub ran out of time and answered with only part of the matches. */
  incomplete_results?: boolean;
  items?: { stargazers_count: number; fork?: boolean }[];
}

const GITHUB_USERNAME = siteConfig.social.github.split("/").filter(Boolean).pop() || "Dicklesworthstone";

/**
 * Add up the stars from the GitHub API, cached to stay inside its rate limits.
 * Returns null unless every page of repositories arrived: a partial total would
 * be printed on the homepage as fact, which is worse than the last recorded one.
 */
export async function fetchGitHubStats(): Promise<GitHubStats | null> {
  if (!process.env.GITHUB_TOKEN) {
    console.warn("GITHUB_TOKEN not found. Skipping live GitHub stats fetch.");
    return null;
  }

  try {
    // The number of repositories says how many pages to ask for
    const userResponse = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}`,
      {
        headers: {
          Accept: "application/vnd.github.v3+json",
          // Add GitHub token if available in environment
          ...(process.env.GITHUB_TOKEN && {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          }),
        },
        next: { revalidate: 3600 }, // Cache for 1 hour
        signal: AbortSignal.timeout(10000), // 10s timeout
      }
    );

    if (!userResponse.ok) {
      throw new Error(`GitHub API error: ${userResponse.status}`);
    }

    const userData = (await userResponse.json()) as GitHubUser;
    const publicRepos = userData.public_repos || 0;
    
    // Fetch repositories using Search API which is more efficient for star counting
    // We fetch non-fork repos for the user, up to 1000 repos (10 pages)
    const pages = Math.min(Math.ceil(publicRepos / 100), 10);
    let totalStars = 0;

    for (let i = 1; i <= pages; i++) {
      // Use search API which is more efficient
      const response = await fetch(
        `https://api.github.com/search/repositories?q=user:${GITHUB_USERNAME}+fork:false&per_page=100&page=${i}&sort=stars`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
            ...(process.env.GITHUB_TOKEN && {
              Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            }),
          },
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(10000), // 10s timeout
        }
      );

      if (!response.ok) {
        const body = await response.text();
        console.warn(`[github-stats] Search API error on page ${i}: ${response.status} ${body}`);
        return null;
      }

      const data = (await response.json()) as RepoSearchPage;
      if (data.incomplete_results || !data.items) {
        console.warn(`[github-stats] Incomplete search results on page ${i}`);
        return null;
      }
      for (const repo of data.items) {
        if (!repo.fork) totalStars += repo.stargazers_count || 0;
      }

      // If we have more than one page, add a tiny delay to be nice to the Search API rate limit (30/min authenticated)
      if (pages > 1 && i < pages) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    return totalStars > 0 ? { totalStars } : null;
  } catch (error) {
    console.error("Failed to fetch GitHub stats:", error);
    return null;
  }
}

/**
 * Get formatted stats string like "10.2K+ stars"
 */
export function formatStarsDisplay(totalStars: number): string {
  return `${formatStarCount(totalStars)}+`;
}
