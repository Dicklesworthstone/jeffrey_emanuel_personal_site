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

/**
 * One essay as a ruled entry that is a single link. `lead` is the larger
 * setting for featured essays; otherwise the date sits in its own column.
 */
export default function WritingCard({ item, lead = false }: { item: WritingItem; lead?: boolean }) {
  const date = item.date && (
    <time dateTime={item.date} className="whitespace-nowrap text-sm tabular-nums text-slate-500">
      {formatWritingDate(item.date)}
    </time>
  );

  return (
    <article className="h-full border-t border-slate-700">
      <Link
        href={item.href}
        className={cn(
          "group h-full py-6",
          lead ? "flex flex-col" : "grid gap-x-8 gap-y-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:py-5"
        )}
      >
        {!lead && <span className="sm:pt-1.5">{date}</span>}
        <div className={cn(lead && "flex flex-1 flex-col")}>
          <h3
            className={cn(
              "text-balance-pro font-display font-semibold leading-snug tracking-tight text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline",
              lead ? "text-2xl sm:text-[1.75rem] sm:leading-tight" : "text-xl"
            )}
          >
            {item.title}
          </h3>
          <p
            className={cn(
              "text-pretty-pro leading-relaxed text-slate-400",
              lead ? "mt-3" : "mt-1.5 max-w-3xl text-[0.9375rem]"
            )}
          >
            {item.blurb}
          </p>
          <p
            className={cn(
              "flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-slate-500",
              lead ? "mt-auto pt-4" : "mt-2"
            )}
          >
            <span>
              {item.category}
              {item.source !== "Blog" && <>, on {SOURCE_LABELS[item.source] ?? item.source}</>}
            </span>
            {lead && date}
          </p>
        </div>
      </Link>
    </article>
  );
}
