/** Shape of lib/data/stargazer-intelligence.json, written by scripts/analyze-stargazers.ts. */
export interface StargazerIntelligence {
  /** Everyone who starred at least one of the repositories read. */
  totalUniqueStargazers: number;
  /** Stargazers by repository name. */
  repoTotals: Record<string, number>;
  /** Most prominent first. */
  people: NotableStargazer[];
  /** ISO timestamp. */
  lastUpdated: string;
}

export interface NotableStargazer {
  login: string;
  /** Falls back to the login. */
  name: string;
  avatarUrl: string;
  /** Names of the repositories here that they starred. */
  reposStarred: string[];
}
