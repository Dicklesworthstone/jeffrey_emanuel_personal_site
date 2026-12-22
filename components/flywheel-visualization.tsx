"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { flywheelDescription, flywheelTools, type FlywheelTool } from "@/lib/content";
import { formatStarCountFull } from "@/lib/format-stars";
import tldrToolStars from "@/lib/data/tldr-tool-stars.json";
import { cn } from "@/lib/utils";

// Star total from the same snapshot /tldr uses, so the two pages cannot drift.
// Only numeric entries are tool stars; the file also carries a `fetchedAt` string.
const TOTAL_STARS = Object.values(tldrToolStars)
  .filter((stars): stars is number => typeof stars === "number")
  .reduce((sum, stars) => sum + stars, 0);

/*
  Geometry in percent of a square, so the diagram scales with its container
  while the nodes keep a fixed, tappable size. Rounded because raw trig floats
  can serialize differently on server and client.
*/
const RADIUS = 44;
const CURVE = 0.3; // how far each line bends toward the centre

const toolById = new Map(flywheelTools.map((tool) => [tool.id, tool]));

const positions = new Map(
  flywheelTools.map((tool, index) => {
    const angle = (index / flywheelTools.length) * 2 * Math.PI - Math.PI / 2;
    const at = (unit: number) => Number((50 + unit * RADIUS).toFixed(2));
    return [tool.id, { x: at(Math.cos(angle)), y: at(Math.sin(angle)) }];
  })
);

/** Each pair of connected tools once, whichever side declares the connection. */
const connections = [
  ...new Map(
    flywheelTools.flatMap((tool) =>
      tool.connectsTo.flatMap((targetId) => {
        const a = positions.get(tool.id);
        const b = positions.get(targetId);
        if (!a || !b) return [];
        const bend = (p: number, q: number) => (((p + q) / 2) * (1 - CURVE) + 50 * CURVE).toFixed(2);
        const path = `M ${a.x} ${a.y} Q ${bend(a.x, b.x)} ${bend(a.y, b.y)} ${b.x} ${b.y}`;
        return [[[tool.id, targetId].sort().join(" "), { from: tool.id, to: targetId, path }] as const];
      })
    )
  ).entries(),
].map(([key, connection]) => ({ key, ...connection }));

const areConnected = (a: string, b: string) =>
  connections.some(({ from, to }) => (from === a && to === b) || (from === b && to === a));

/**
 * Every tool the diagram joins to this one, in this tool's own words where it has
 * some and otherwise in the other tool's, so the list matches the lines that light up.
 */
const integrationsOf = (tool: FlywheelTool) =>
  [
    ...tool.connectsTo,
    ...flywheelTools.filter(({ id }) => !tool.connectsTo.includes(id) && areConnected(tool.id, id)).map(({ id }) => id),
  ].flatMap((id) => {
    const other = toolById.get(id);
    if (!other) return [];
    const text = tool.connectionDescriptions[id] ?? other.connectionDescriptions[tool.id] ?? "Integration";
    return [{ id, shortName: other.shortName, text }];
  });

function ToolDetail({ tool, onClose }: { tool: FlywheelTool; onClose?: () => void }) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold leading-snug text-slate-100">{tool.name}</h3>
          <p className="mt-1 text-[0.9375rem] text-slate-400">
            {tool.tagline}
            {Boolean(tool.stars) && (
              <span className="tabular-nums">, {formatStarCountFull(tool.stars ?? 0)} stars</span>
            )}
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${tool.name}`}
            className="-mr-3 -mt-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <ul className="mt-4 space-y-1.5 text-[0.9375rem] leading-snug text-slate-300">
        {tool.features.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <span className="mt-[0.6em] h-px w-3 shrink-0 bg-brand" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>

      <h4 className="mt-5 text-sm font-semibold text-slate-100">Integrates with</h4>
      <dl className="mt-2 text-sm leading-snug">
        {integrationsOf(tool).map(({ id, shortName, text }) => (
          <div key={id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 border-t border-slate-700 py-2">
            <dt className="font-semibold text-slate-300">{shortName}</dt>
            <dd className="text-slate-400">{text}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 flex flex-wrap gap-x-5 text-[0.9375rem]">
        <a
          href={tool.href}
          target="_blank"
          rel="noopener noreferrer"
          className="link-brand inline-flex min-h-11 items-center"
        >
          View on GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {tool.demoUrl && (
          <a
            href={tool.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-brand inline-flex min-h-11 items-center"
          >
            Try the demo
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        {tool.projectSlug && (
          <Link href={`/projects/${tool.projectSlug}`} className="link-brand inline-flex min-h-11 items-center">
            Learn more
          </Link>
        )}
      </p>
    </>
  );
}

/** Which flywheel tools feed which: point at one to preview it, press it to keep it open. */
export default function FlywheelVisualization() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId;
  const activeTool = activeId ? toolById.get(activeId) : undefined;

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 lg:grid lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="p-5 sm:p-10">
        {/* role="group", not "img": the nodes inside are controls. */}
        <div
          role="group"
          aria-label="Interactive flywheel showing tool connections"
          className="relative mx-auto aspect-square w-full max-w-[32rem]"
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {connections.map(({ key, from, to, path }) => {
              const lit = activeId === from || activeId === to;
              return (
                <path
                  key={key}
                  d={path}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={lit ? 2.5 : 1.25}
                  className={cn(
                    "transition-opacity duration-150",
                    lit ? "stroke-brand" : "stroke-slate-600",
                    activeId && !lit && "opacity-40"
                  )}
                />
              );
            })}
          </svg>

          {flywheelTools.map((tool) => {
            const isActive = tool.id === activeId;
            const isLinked = activeId !== null && areConnected(activeId, tool.id);
            return (
              <button
                key={tool.id}
                type="button"
                aria-label={`${tool.name}: ${tool.tagline}`}
                aria-pressed={tool.id === selectedId}
                aria-controls="flywheel-detail"
                onClick={() => setSelectedId((current) => (current === tool.id ? null : tool.id))}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHoveredId(tool.id)}
                onPointerLeave={() => setHoveredId(null)}
                style={{ left: `${positions.get(tool.id)?.x}%`, top: `${positions.get(tool.id)?.y}%` }}
                className={cn(
                  "absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 text-xs font-bold transition-colors duration-150 sm:h-12 sm:w-16 sm:text-sm",
                  isActive
                    ? "border-brand bg-brand text-on-brand"
                    : isLinked
                      ? "border-brand bg-slate-950 text-white"
                      : activeId
                        ? "border-slate-700 bg-slate-950 text-slate-500"
                        : "border-slate-600 bg-slate-950 text-white"
                )}
              >
                {tool.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div id="flywheel-detail" className="border-t border-slate-700 p-6 sm:p-8 lg:border-l lg:border-t-0">
        {activeTool ? (
          <ToolDetail tool={activeTool} onClose={selectedId === activeTool.id ? () => setSelectedId(null) : undefined} />
        ) : (
          <>
            <p className="text-pretty-pro leading-relaxed text-slate-300">{flywheelDescription.description}</p>
            <p className="mt-4 font-semibold text-slate-100">
              {flywheelTools.length} tools, {formatStarCountFull(TOTAL_STARS)} stars across the tools
            </p>
            <p className="mt-1 text-slate-400">Click a tool to explore its connections</p>
          </>
        )}
      </div>
    </div>
  );
}
