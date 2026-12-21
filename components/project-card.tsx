import Link from "next/link";
import type { Project } from "@/lib/content";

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
 * One ruled entry in a project index. The link is the name, stretched over the
 * whole entry. Phones get name, stars and the one-liner; the rest stays in the HTML.
 */
export default function ProjectCard({ project }: { project: Project }) {
  const stars = starsFromBadge(project.badge);
  const kind = KIND_LABEL[project.kind];
  const meta = [...(kind ? [kind] : []), ...project.tags.slice(0, 3).filter((tag) => tag !== kind)];

  return (
    <article className="group relative h-full border-t border-slate-700 py-3.5 sm:pb-6 sm:pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-semibold leading-snug text-slate-100">
          <Link
            href={project.slug ? `/projects/${project.slug}` : project.href}
            {...(project.slug ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="decoration-brand underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {project.name}
            {!project.slug && <span className="sr-only"> (opens in a new tab)</span>}
          </Link>
        </h3>
        {project.badge && (
          <p className="shrink-0 text-sm tabular-nums text-slate-300">
            {stars ?? project.badge}
            {stars && <span className="text-slate-500"> stars</span>}
          </p>
        )}
      </div>
      <p className="mt-1 text-[0.9375rem] leading-snug text-slate-400 sm:text-slate-300">{project.short}</p>
      <p className="mt-2 hidden text-sm leading-relaxed text-slate-400 sm:line-clamp-2">{project.description}</p>
      <p className="mt-2 hidden text-sm text-slate-500 sm:block">{meta.join(", ")}</p>
    </article>
  );
}
