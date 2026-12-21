import type { Stat } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Split a stat value like "34.5K+" into its number and its affixes, so the
 * digits can carry the weight and the unit can sit back.
 * Exported for testing.
 */
export function parseStatValue(value: string): {
  number: number;
  prefix: string;
  suffix: string;
  isAnimatable: boolean;
} {
  // Match patterns like "10K+", "7", "15+", "20K+", "$600B". Only a currency
  // symbol counts as a prefix: approximations such as "~15M" are rendered
  // verbatim rather than split.
  const match = value.match(/^([$€£¥])?([0-9,.]+)(K|M|B)?(\+)?$/i);

  if (!match) {
    return { number: 0, prefix: "", suffix: value, isAnimatable: false };
  }

  const [, prefix, numStr, magnitude, plus] = match;
  const num = parseFloat(numStr.replace(/,/g, ""));
  const suffix = `${magnitude || ""}${plus || ""}`;

  return { number: num, prefix: prefix || "", suffix, isAnimatable: true };
}

/** A ruled row of figures. Server-rendered: the real numbers are in the HTML. */
export default function StatsGrid({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-10 sm:grid-cols-3", className)}>
      {stats.map((stat) => {
        const parsed = parseStatValue(stat.value);

        return (
          <div
            key={stat.label}
            className="flex flex-row-reverse items-baseline justify-between gap-4 border-t border-slate-700 py-4 sm:flex-col sm:justify-start sm:gap-1"
          >
            <dt className="text-right text-[0.9375rem] text-slate-400 sm:order-2 sm:text-left">
              {stat.label}
              {stat.asOf && <span className="text-slate-500"> ({stat.asOf})</span>}
            </dt>
            <dd className="font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-100 sm:order-1 sm:text-4xl">
              {parsed.isAnimatable ? (
                <>
                  {parsed.prefix}
                  {parsed.number.toLocaleString("en-US")}
                  <span className="text-brand">{parsed.suffix}</span>
                </>
              ) : (
                stat.value
              )}
            </dd>
            {stat.helper && (
              <dd className="hidden text-sm leading-relaxed text-slate-500 lg:order-3 lg:block">{stat.helper}</dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}
