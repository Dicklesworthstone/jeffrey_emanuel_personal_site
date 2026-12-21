import Image from "next/image";
import stargazerJson from "@/lib/data/stargazer-intelligence.json";
import { formatReach, type StargazerIntelligence } from "@/lib/stargazer-types";
import { cn } from "@/lib/utils";

const intelligence = stargazerJson as unknown as StargazerIntelligence;

const AVATAR = {
  compact: { px: 32, className: "h-8 w-8", overlap: "-space-x-2" },
  project: { px: 40, className: "h-10 w-10", overlap: "-space-x-3" },
};

interface NotableStargazersProps {
  /** "compact" sits inline beside a link; "project" is the larger strip on a project page. */
  variant?: keyof typeof AVATAR;
  /** Repo key in stargazer-intelligence.json. Omit for the strip across all repos. */
  repoSlug?: string;
  maxItems?: number;
  className?: string;
}

/**
 * Overlapping avatars of well-known people who starred the repos. A server
 * component, so it renders nothing at all (no script, no placeholder) while
 * the data file has no entries.
 */
export default function NotableStargazers({
  variant = "compact",
  repoSlug,
  maxItems = 5,
  className,
}: NotableStargazersProps) {
  const repo = repoSlug ? intelligence.byRepo[repoSlug] : undefined;
  const stargazers = (repoSlug ? (repo?.topStargazers ?? []) : intelligence.topStargazers).slice(0, maxItems);
  if (stargazers.length === 0) return null;

  const total = repoSlug ? (repo?.totalCount ?? 0) : intelligence.totalUniqueStargazers;
  const remaining = Math.max(0, total - stargazers.length);
  const avatar = AVATAR[variant];

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <ul className={cn("flex", avatar.overlap)}>
        {stargazers.map((person) => (
          <li key={person.login} className="relative hover:z-10 focus-within:z-10">
            <a
              href={`https://github.com/${person.login}`}
              target="_blank"
              rel="noopener noreferrer"
              title={[person.name, person.company].filter(Boolean).join(", ")}
              aria-label={`${person.name} from ${person.company || "GitHub"} - view profile (opens in a new tab)`}
              className="block rounded-full ring-2 ring-slate-950 hover:ring-brand"
            >
              <Image
                src={person.avatarUrl}
                alt=""
                width={avatar.px}
                height={avatar.px}
                className={cn("rounded-full", avatar.className)}
              />
            </a>
          </li>
        ))}
      </ul>
      {remaining > 0 && <span className="text-sm text-slate-400">+{formatReach(remaining)} more</span>}
    </div>
  );
}
