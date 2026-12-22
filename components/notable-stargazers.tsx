import Image from "next/image";
import { stargazersKnownFor } from "@/lib/content";
import stargazerData from "@/lib/data/stargazer-intelligence.json";
import type { StargazerIntelligence } from "@/lib/stargazer-types";
import { cn } from "@/lib/utils";

const { people, repoTotals, totalUniqueStargazers }: StargazerIntelligence = stargazerData;

/**
 * The well-known people who starred one repository, or any of them, with the
 * number of stargazers they are among.
 */
export function getNotableStargazers(repo?: string) {
  return {
    total: repo ? (repoTotals[repo as keyof typeof repoTotals] ?? 0) : totalUniqueStargazers,
    people: Object.entries(stargazersKnownFor).flatMap(([login, knownFor]) => {
      const person = people.find((p) => p.login === login && (!repo || p.reposStarred.includes(repo)));
      return person ? [{ login, knownFor, name: person.name, avatarUrl: person.avatarUrl }] : [];
    }),
  };
}

/** Names, faces and what each person is known for, linking to their GitHub profiles. */
export default function NotableStargazers({
  people: shown,
  className,
}: {
  people: ReturnType<typeof getNotableStargazers>["people"];
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-x-8 gap-y-5 sm:grid-cols-2", className)}>
      {shown.map((person) => (
        <li key={person.login}>
          <a
            href={`https://github.com/${person.login}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3.5"
          >
            <Image src={person.avatarUrl} alt="" width={48} height={48} className="size-12 rounded-full bg-slate-800" />
            <span>
              <span className="block font-semibold leading-snug text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline">
                {person.name}
              </span>
              <span className="block text-[0.9375rem] leading-snug text-slate-400">{person.knownFor}</span>
              <span className="sr-only"> (opens GitHub in a new tab)</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
