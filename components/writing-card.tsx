import type { CSSProperties } from "react";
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

/** Poster colours, dealt out in order. White text is at least 6:1 on every one. */
const POSTER_COLORS = ["#1b3fd6", "#8f1d5c", "#0b4a43", "#6322b8", "#a8391f", "#0d5570"];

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

/** A featured essay as a block of colour. The first one is the lead: orange, and wider than the rest. */
export function WritingPoster({ item, index }: { item: WritingItem; index: number }) {
  const lead = index === 0;

  return (
    <article
      className={cn("h-full rounded-2xl sm:rounded-3xl", lead ? "light band-hot" : "dark")}
      style={
        lead
          ? undefined
          : ({
              background: POSTER_COLORS[(index - 1) % POSTER_COLORS.length],
              "--site-focus-ring": "#ffffff",
            } as CSSProperties)
      }
    >
      <Link
        href={item.href}
        className={cn("group flex h-full flex-col rounded-[inherit] p-6 text-white", lead ? "sm:p-10" : "sm:min-h-80 sm:p-7")}
      >
        <h3
          className={cn(
            "text-balance-pro font-display font-extrabold decoration-2 underline-offset-4 group-hover:underline",
            lead
              ? "text-4xl leading-none tracking-[-0.04em] sm:text-6xl lg:text-7xl"
              : "text-2xl leading-[1.08] tracking-[-0.025em] sm:text-[1.75rem]"
          )}
        >
          {item.title}
        </h3>
        <p className={cn("text-pretty-pro mt-4 leading-relaxed", lead ? "max-w-2xl sm:text-lg" : "text-white/90")}>
          {item.blurb}
        </p>
        <p className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1 pt-6 text-[0.9375rem] font-medium">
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
