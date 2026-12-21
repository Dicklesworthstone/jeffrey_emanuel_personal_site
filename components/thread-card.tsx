import type { ThreadItem } from "@/lib/content";

/** One X thread as a ruled entry that is a single link. */
export default function ThreadCard({ thread }: { thread: ThreadItem }) {
  return (
    <article className="h-full border-t border-slate-700">
      <a href={thread.href} target="_blank" rel="noreferrer noopener" className="group block h-full py-5">
        <h3 className="text-lg font-semibold leading-snug text-slate-100 decoration-brand underline-offset-4 group-hover:underline">
          {thread.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </h3>
        <p className="text-pretty-pro mt-1.5 text-[0.9375rem] leading-relaxed text-slate-400">{thread.blurb}</p>
      </a>
    </article>
  );
}
