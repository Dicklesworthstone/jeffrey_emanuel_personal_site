import type { LiveDemo } from "@/lib/content";

/** Same ruled entry as ProjectCard, for something you can open and use in the browser. */
export default function DemoCard({ demo }: { demo: LiveDemo }) {
  return (
    <article className="group relative h-full border-t border-slate-700 py-3.5 sm:pb-6 sm:pt-4">
      <h3 className="font-semibold leading-snug text-slate-100">
        <a
          href={demo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="decoration-brand underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {demo.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </h3>
      <p className="mt-1 text-[0.9375rem] leading-snug text-slate-400 sm:text-slate-300">{demo.description}</p>
      {demo.longDescription && (
        <p className="mt-2 hidden text-sm leading-relaxed text-slate-400 sm:line-clamp-2">{demo.longDescription}</p>
      )}
      <p className="mt-2 hidden text-sm text-slate-500 sm:block">{demo.technologies.slice(0, 3).join(", ")}</p>
    </article>
  );
}
