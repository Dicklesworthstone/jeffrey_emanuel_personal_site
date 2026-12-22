import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

/** The open-source majority goes unlabelled; only the exceptions say what they are. */
const KIND_LABEL: Partial<Record<Project["kind"], string>> = {
  product: "Product",
  research: "Research",
  "rust-port": "Rust port",
};

/** "2,244 stars" → "2,244"; null for badges that aren't a star count ("Layer-1 protocol"). */
export function starsFromBadge(badge?: string): string | null {
  return badge?.match(/^([\d,]+\.?\d*[KkMm]?\+?)\s+stars?$/)?.[1] ?? null;
}

/**
 * One entry in the project index: under its picture if it has one, otherwise
 * under a rule. The link is the name, stretched over the whole entry. Phones
 * get name, stars and the one-liner, with the picture beside them; the rest
 * stays in the HTML.
 */
export default function ProjectCard({ project, picture }: { project: Project; picture?: string }) {
  const stars = starsFromBadge(project.badge);
  const kind = KIND_LABEL[project.kind];
  const meta = [...(kind ? [kind] : []), ...project.tags.slice(0, 3).filter((tag) => tag !== kind)];

  return (
    <article
      className={cn(
        "group relative h-full border-t border-slate-700 py-3.5",
        picture
          ? "grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 sm:block sm:border-t-0 sm:pb-9 sm:pt-0"
          : "sm:pb-6 sm:pt-4"
      )}
    >
      {picture && (
        <span className="relative block aspect-[4/3] self-start overflow-hidden rounded-lg bg-slate-900 sm:mb-4 sm:aspect-[16/10] sm:rounded-2xl">
          <Image
            src={picture}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 104px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </span>
      )}
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className={cn("font-semibold leading-snug text-slate-100", picture && "sm:text-xl sm:font-bold")}>
            <Link
              href={project.slug ? `/projects/${project.slug}` : project.href}
              {...(project.slug ? {} : { target: "_blank", rel: "noopener" })}
              className="decoration-brand underline-offset-4 after:absolute after:inset-0 group-hover:underline"
            >
              {project.name}
              {!project.slug && <span className="sr-only"> (opens in a new tab)</span>}
            </Link>
          </h3>
          {project.badge && (
            <p className="shrink-0 text-sm text-slate-300">
              {stars ?? project.badge}
              {stars && <span className="text-slate-500"> stars</span>}
            </p>
          )}
        </div>
        <p className="mt-1 text-[0.9375rem] leading-snug text-slate-400 sm:text-slate-300">{project.short}</p>
        <p className="mt-2 hidden text-sm leading-relaxed text-slate-400 sm:line-clamp-2">{project.description}</p>
        <p className="mt-2 hidden text-sm text-slate-500 sm:block">{meta.join(", ")}</p>
      </div>
    </article>
  );
}
