"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { FeaturedSite, SiteField } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Tiles on screen before "Show all", and on phones. See `featuredSites` for why these numbers. */
export const WALL_PREVIEW = 18;
export const WALL_PREVIEW_PHONE = 9;

interface FeaturedSitesProps {
  sites: FeaturedSite[];
  fields: readonly { id: SiteField; label: string; color: string }[];
}

/** A filtered field has 3 to 10 sites; pick the column count that leaves no short last row. */
function filteredColumns(count: number): string {
  if (count % 5 === 0) return "lg:grid-cols-5";
  if (count % 4 === 0) return "lg:grid-cols-4";
  return "lg:grid-cols-3";
}

/**
 * The homepage wall: a picture from every site he runs, edge to edge. All of
 * the links are in the server HTML; the ones past the preview are only hidden.
 * His own sites, so no noreferrer: they can see the visit came from here.
 */
export default function FeaturedSites({ sites, fields }: FeaturedSitesProps) {
  const [field, setField] = useState<SiteField | null>(null);
  const [expanded, setExpanded] = useState(false);
  const wall = useRef<HTMLUListElement>(null);
  const colorOf = Object.fromEntries(fields.map(({ id, color }) => [id, color]));
  const countOf = (id: SiteField) => sites.filter((site) => site.field === id).length;

  const showAll = () => {
    const firstNew = window.matchMedia("(min-width: 640px)").matches ? WALL_PREVIEW : WALL_PREVIEW_PHONE;
    setExpanded(true);
    // The button that had focus is gone; carry on from the first tile it revealed.
    requestAnimationFrame(() => wall.current?.querySelectorAll("a")[firstNew]?.focus({ preventScroll: true }));
  };

  const chip = (id: SiteField | null, label: string, count: number, color?: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={field === id}
      onClick={() => setField(id)}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[0.9375rem] font-medium",
        field === id
          ? "border-slate-100 bg-slate-100 text-slate-950"
          : "border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
      )}
    >
      {color && <span className="size-2.5 rounded-full" style={{ background: color }} aria-hidden="true" />}
      {label}
      {/* Slightly quieter than the label; opacity so it holds on both the filled and the plain chip. */}
      <span className="opacity-70">{count}</span>
    </button>
  );

  return (
    <div>
      <div
        role="group"
        aria-label="Filter sites by field"
        className="no-scrollbar mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-1 sm:flex-wrap sm:px-6 lg:px-8"
      >
        {chip(null, "Everything", sites.length)}
        {fields.map(({ id, label, color }) => chip(id, label, countOf(id), color))}
      </div>

      <ul
        ref={wall}
        className={cn(
          "mt-4 grid grid-flow-dense grid-cols-2 gap-2 px-2 sm:grid-cols-3 sm:gap-2.5 sm:px-2.5",
          field ? filteredColumns(countOf(field)) : "lg:grid-cols-5 xl:grid-cols-6"
        )}
      >
        {sites.map((site, index) => {
          const large = Boolean(site.large) && !field;
          const shown = field ? site.field === field : expanded || index < WALL_PREVIEW;
          const phoneHidden = !field && !expanded && index >= WALL_PREVIEW_PHONE;
          return (
            <li
              key={site.id}
              hidden={!shown}
              className={cn(
                "aspect-[4/3] self-stretch justify-self-stretch",
                large && "col-span-2 row-span-2",
                phoneHidden && "max-sm:hidden",
                (field || index >= WALL_PREVIEW) && "tile-in"
              )}
            >
              {/* Dark in both themes: the pictures are, and the caption sits on them. */}
              <a
                href={site.url}
                target="_blank"
                rel="noopener"
                data-cta={`wall-${site.id}`}
                className="dark group relative block h-full overflow-hidden rounded-xl bg-slate-900"
              >
                <Image
                  src={`/sites/${site.id}.webp`}
                  alt=""
                  fill
                  loading={index < 6 ? "eager" : "lazy"}
                  sizes={
                    field
                      ? "(min-width: 640px) 33vw, 50vw"
                      : large
                        ? "(min-width: 1280px) 34vw, (min-width: 1024px) 40vw, (min-width: 640px) 67vw, 100vw"
                        : "(min-width: 1280px) 17vw, (min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span
                  className={cn(
                    "tile-scrim absolute inset-x-0 bottom-0 block",
                    large ? "px-4 pb-3.5 pt-16" : "px-3 pb-2.5 pt-9"
                  )}
                >
                  <span
                    className={cn(
                      "flex items-center gap-2 font-semibold leading-tight text-white",
                      large ? "text-xl sm:text-2xl" : "text-[0.9375rem]"
                    )}
                  >
                    <span
                      className={cn("shrink-0 rounded-full", large ? "size-2.5" : "size-2")}
                      style={{ background: colorOf[site.field] }}
                      aria-hidden="true"
                    />
                    {site.title}
                  </span>
                  <span
                    className={cn(
                      "text-pretty-pro block text-slate-200",
                      large ? "mt-1 text-[0.9375rem] leading-snug sm:text-base" : "mt-0.5 text-[0.8125rem] leading-snug"
                    )}
                  >
                    {site.tagline}
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      {!field && !expanded && (
        <p className="mt-5 text-center">
          <button type="button" onClick={showAll} className="btn-secondary">
            Show all {sites.length} sites
          </button>
        </p>
      )}
    </div>
  );
}
