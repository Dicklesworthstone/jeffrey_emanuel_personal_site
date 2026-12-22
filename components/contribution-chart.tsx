"use client";

import { useMemo, useState, type PointerEvent } from "react";

const DAY_MS = 86_400_000;
/** Top of the value axis; rounded up from the busiest day to the next 1,000. */
const axisMax = (peak: number) => Math.ceil(peak / 1000) * 1000;

const formatDay = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

interface ContributionChartProps {
  start: string;
  total: number;
  daily: number[];
}

/**
 * A year of GitHub contributions drawn the way a terminal draws trading
 * volume: one bar per day, value axis on the right, a crosshair that reads out
 * the day. The bars are one server-rendered SVG path. The plot itself follows
 * the mouse or finger; the native range input over it is for the keyboard and
 * screen readers, and lets pointers through because iOS only accepts a touch
 * that starts on a range's thumb.
 */
export default function ContributionChart({ start, total, daily }: ContributionChartProps) {
  const [day, setDay] = useState<number | null>(null);
  const startMs = Date.parse(start);
  const count = daily.length;

  const { bars, peakDay, max, months } = useMemo(() => {
    const peak = Math.max(...daily);
    const max = axisMax(peak);
    const bars = daily.map((value, i) => `M${i} ${max}V${max - value}h.74V${max}z`).join("");
    const months = daily.flatMap((_, i) => {
      const date = new Date(startMs + i * DAY_MS);
      return date.getUTCDate() === 1
        ? [{ i, label: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) }]
        : [];
    });
    return { bars, peakDay: daily.indexOf(peak), max, months };
  }, [daily, startMs]);

  const shown = day ?? peakDay;
  const shownDate = formatDay(startMs + shown * DAY_MS);
  const shownValue = daily[shown].toLocaleString("en-US");
  const left = (i: number) => `${((i + 0.37) / count) * 100}%`;

  const readDay = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const next = Math.floor(((event.clientX - box.left) / box.width) * count);
    setDay(Math.min(count - 1, Math.max(0, next)));
  };

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[0.9375rem]">
        <span className="text-slate-300">
          <strong className="font-semibold text-slate-100">{total.toLocaleString("en-US")}</strong>{" "}
          GitHub contributions in the past year
        </span>
        <span className="text-slate-400">
          {day === null && "Busiest day: "}
          {shownDate}, <span className="font-semibold text-slate-200">{shownValue}</span>
        </span>
      </figcaption>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
        <div
          className="relative h-40 cursor-crosshair touch-pan-y border-b border-slate-700 sm:h-56 lg:h-72"
          onPointerDown={readDay}
          onPointerMove={readDay}
          // The finger turned out to be scrolling the page.
          onPointerCancel={() => setDay(null)}
          // A lifted finger also "leaves"; keep the day it chose.
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setDay(null);
          }}
        >
          {[1, 0.6, 0.2].map((fraction) => (
            <span
              key={fraction}
              className="absolute inset-x-0 h-px bg-slate-800"
              style={{ bottom: `${fraction * 100}%` }}
              aria-hidden="true"
            />
          ))}

          <svg
            className="chart-draw absolute inset-0 h-full w-full"
            viewBox={`0 0 ${count} ${max}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d={bars} className="fill-slate-500" />
            {/* The day the caption is reading out. */}
            <path d={`M${shown} ${max}V${max - daily[shown]}h.74V${max}z`} className="fill-brand" />
          </svg>

          <span
            className="pointer-events-none absolute inset-y-0 w-px bg-slate-100"
            style={{ left: left(shown), opacity: day === null ? 0 : 1 }}
            aria-hidden="true"
          />

          <input
            type="range"
            min={0}
            max={count - 1}
            value={shown}
            onChange={(event) => setDay(Number(event.target.value))}
            onBlur={() => setDay(null)}
            aria-label="Contributions by day"
            aria-valuetext={`${shownDate}: ${shownValue} contributions`}
            className="pointer-events-none absolute inset-0 h-full w-full appearance-none opacity-0"
          />
          {/* The input itself is transparent, so its focus ring is drawn here. */}
          <span
            className="pointer-events-none absolute -inset-1 hidden rounded-sm outline-2 outline-brand-strong [input:focus-visible+&]:block"
            aria-hidden="true"
          />
        </div>

        <div className="relative hidden w-8 text-xs tabular-nums text-slate-500 sm:block" aria-hidden="true">
          {[1, 0.6, 0.2].map((fraction) => (
            <span key={fraction} className="absolute translate-y-1/2" style={{ bottom: `${fraction * 100}%` }}>
              {(max * fraction) / 1000}K
            </span>
          ))}
        </div>

        <div className="relative col-start-1 mt-2 h-4 text-xs text-slate-500" aria-hidden="true">
          {months.map(({ i, label }, index) => (
            <span
              key={i}
              className={index % 3 === 0 ? "absolute" : "absolute hidden sm:inline"}
              style={{ left: left(i) }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
