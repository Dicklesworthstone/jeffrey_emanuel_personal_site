import Link from "next/link";
import type { WritingItem } from "@/lib/content";
import { cn } from "@/lib/utils";

// Readable names for the source codes used in lib/content.ts.
const SOURCE_LABELS: Record<WritingItem["source"], string> = {
  YTO: "YouTube Transcript Optimizer",
  FMD: "Fix My Documents",
  GitHub: "GitHub",
  Blog: "Blog",
};

function formatWritingDate(iso: string): string {
  const parsed = new Date(iso.includes("T") ? iso : `${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function WritingDate({ iso, className }: { iso: string; className?: string }) {
  return (
    <time dateTime={iso} className={cn("whitespace-nowrap", className)}>
      {formatWritingDate(iso)}
    </time>
  );
}

function sourceLine(item: WritingItem) {
  return item.source === "Blog" ? item.category : `${item.category}, on ${SOURCE_LABELS[item.source] ?? item.source}`;
}

/** A featured essay. The lead is the page's one block of orange; the rest stand under a heavy rule. */
export function WritingPoster({ item, lead = false }: { item: WritingItem; lead?: boolean }) {
  return (
    <article className={cn("h-full", lead ? "light band-hot rounded-2xl" : "border-t-2 border-slate-100")}>
      <Link
        href={item.href}
        className={cn("group flex h-full flex-col rounded-[inherit]", lead ? "p-6 sm:p-10" : "pb-2 pt-5")}
      >
        <h3
          className={cn(
            "text-balance-pro font-display font-extrabold text-slate-100 decoration-2 underline-offset-4 group-hover:underline",
            lead
              ? "text-4xl leading-none tracking-[-0.04em] sm:text-6xl lg:text-7xl"
              : "text-2xl leading-[1.1] tracking-[-0.025em] decoration-brand"
          )}
        >
          {item.title}
        </h3>
        <p className={cn("text-pretty-pro mt-3 leading-relaxed text-slate-400", lead && "max-w-2xl sm:mt-4 sm:text-lg")}>
          {item.blurb}
        </p>
        <p
          className={cn(
            "mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1 text-[0.9375rem] text-slate-500",
            lead ? "pt-6 font-medium" : "pt-4"
          )}
        >
          <span>{sourceLine(item)}</span>
          {item.date && <WritingDate iso={item.date} />}
        </p>
      </Link>
    </article>
  );
}

/** One archived essay as a ruled entry that is a single link, with the date in its own column. */
export default function WritingCard({ item }: { item: WritingItem }) {
  return (
    <article className="h-full border-t border-slate-700">
      <Link href={item.href} className="group grid h-full gap-x-8 gap-y-1 py-6 sm:grid-cols-[7rem_minmax(0,1fr)] sm:py-5">
        <span className="sm:pt-1.5">
          {item.date && <WritingDate iso={item.date} className="text-sm text-slate-500" />}
        </span>
        <div>
          <h3 className="text-balance-pro font-display text-xl font-bold leading-snug tracking-tight text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline">
            {item.title}
          </h3>
          <p className="text-pretty-pro mt-1.5 max-w-3xl text-[0.9375rem] leading-relaxed text-slate-400">{item.blurb}</p>
          <p className="mt-2 text-sm text-slate-500">{sourceLine(item)}</p>
        </div>
      </Link>
    </article>
  );
}
