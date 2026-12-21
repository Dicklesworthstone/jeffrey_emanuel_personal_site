import type { TimelineItem } from "@/lib/content";

const MONTH_INDEX: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/**
 * Sort key for a period's start: "Aug 2020 – Dec 2021" → 2020*12+7, "2001 – 2005" → 2001*12.
 * Unparseable periods sort last.
 */
function periodStart(period: string): number {
  const start = period.split(/[–—-]/)[0].trim();
  const match = start.match(/^(?:([A-Za-z]{3})[A-Za-z]*\.?\s+)?(\d{4})$/);
  if (!match) return Number.NEGATIVE_INFINITY;
  const month = match[1] ? (MONTH_INDEX[match[1].toLowerCase()] ?? 0) : 0;
  return Number(match[2]) * 12 + month;
}

/** Career history as ruled rows, newest first regardless of authoring order in lib/content.ts. */
export default function Timeline({ items }: { items: TimelineItem[] }) {
  const sorted = [...items].sort((a, b) => periodStart(b.period) - periodStart(a.period));

  return (
    <ol className="border-b border-slate-700">
      {sorted.map((item) => (
        <li
          key={`${item.org}-${item.period}`}
          className="grid gap-x-8 gap-y-1 border-t border-slate-700 py-4 sm:py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <p className="text-[0.9375rem] tabular-nums text-slate-400 sm:pt-0.5">{item.period}</p>
          <div>
            <h3 className="text-lg font-semibold leading-snug text-slate-100">{item.org}</h3>
            <p className="mt-0.5 text-[0.9375rem] text-slate-300">
              {item.title}, {item.location}
            </p>
            <p className="text-pretty-pro mt-1.5 hidden text-[0.9375rem] leading-relaxed text-slate-400 sm:block">
              {item.body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
