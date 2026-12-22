import Image from "next/image";
import { Plus } from "lucide-react";
import type { FeaturedSite, SiteField } from "@/lib/content";

interface FeaturedSitesProps {
  sites: FeaturedSite[];
  fields: readonly { id: SiteField; label: string }[];
}

/**
 * Every site he runs, as an index: one row per field, the first one open. A
 * closed row still names its sites, so the range shows without a click. Native
 * <details>, so it needs no JavaScript and every link is in the server HTML.
 * The rows are deliberately not an exclusive group: closing one above the row
 * you tapped would pull the page out from under you. Each field has its own
 * picture, public/art/<id>.webp, which loads once its row is open.
 *
 * His own sites, so no noreferrer: they can see the visit came from here.
 */
export default function FeaturedSites({ sites, fields }: FeaturedSitesProps) {
  return (
    <div className="border-b border-slate-700">
      {fields.map(({ id, label }, index) => {
        const inField = sites.filter((site) => site.field === id);
        return (
          <details key={id} open={index === 0} className="group/field border-t border-slate-700">
            <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] lg:py-6 [&::-webkit-details-marker]:hidden">
              <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.025em] text-slate-100 lg:text-3xl">
                {label}
                <span className="sr-only">, {inField.length} sites</span>
              </h3>
              <span
                className="col-start-1 mt-1 truncate text-slate-500 group-open/field:hidden lg:col-start-2 lg:mt-0"
                aria-hidden="true"
              >
                {inField.map((site) => site.title).join(", ")}
              </span>
              <Plus
                className="col-start-2 row-start-1 size-6 text-slate-400 transition-transform duration-200 group-open/field:rotate-45 lg:col-start-3"
                aria-hidden="true"
              />
            </summary>
            {/* The summary's columns again, so the sites line up with the names they replace. */}
            <div className="grid gap-x-6 gap-y-7 pb-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_1.5rem] lg:pb-11">
              <div className="self-start overflow-hidden rounded-2xl bg-art lg:mr-6">
                <Image
                  src={`/art/${id}.webp`}
                  alt=""
                  width={960}
                  height={640}
                  sizes="(min-width: 1024px) 380px, 100vw"
                  className="w-full"
                />
              </div>
              <ul className="grid content-start gap-x-10 gap-y-5 sm:grid-cols-2">
                {inField.map((site) => (
                  <li key={site.id}>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener"
                      data-cta={`site-${site.id}`}
                      className="group/site block min-h-11"
                    >
                      <span className="block text-lg font-semibold leading-snug text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover/site:underline">
                        {site.title}
                      </span>
                      <span className="text-pretty-pro mt-0.5 block leading-snug text-slate-400">{site.tagline}</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        );
      })}
    </div>
  );
}
