import Image from "next/image";
import type { Site, siteGroups } from "@/lib/content";
import { cn } from "@/lib/utils";

/** His own sites, so no noreferrer: they can see the visit came from here. */
const linkTo = (site: Site) => ({
  href: site.repo ?? site.url,
  target: "_blank",
  rel: "noopener",
  "data-cta": `site-${site.id}`,
});

/** A price, or where the link goes while the site itself is still being built. */
const noteFor = (site: Site) => site.price ?? (site.repo && "On GitHub, site soon");

const titleClass =
  "font-semibold leading-snug text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover/site:underline";

/**
 * Sites with a picture each: what people can buy or book, and the industry
 * engines. Phones get a row per site, wider screens a tile. The picture is
 * public/art/<id>.webp, from the site's own illustrated set.
 */
export function SiteTiles({ sites }: { sites: Site[] }) {
  return (
    <ul
      className={cn(
        "grid gap-x-6 gap-y-7 sm:grid-cols-2 sm:gap-y-11 md:grid-cols-3",
        // Whichever count leaves no gap at the end of the last row.
        sites.length % 5 === 0 ? "xl:grid-cols-5" : sites.length % 4 === 0 && "lg:grid-cols-4"
      )}
    >
      {sites.map((site) => (
        <li key={site.id}>
          <a
            {...linkTo(site)}
            className="group/site grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-x-4 sm:block"
          >
            <span className="block overflow-hidden rounded-xl bg-art sm:rounded-2xl">
              <Image
                src={`/art/${site.id}.webp`}
                alt=""
                width={960}
                height={640}
                sizes="(min-width: 1280px) 390px, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 120px"
                className="w-full transition-transform duration-300 ease-out motion-safe:group-hover/site:scale-[1.04]"
              />
            </span>
            <span className="block sm:mt-4">
              <span className={`block text-lg ${titleClass}`}>{site.title}</span>
              <span className="text-pretty-pro mt-1 block text-[0.9375rem] leading-snug text-slate-400">
                {site.tagline}
              </span>
              {noteFor(site) && (
                <span className="mt-1.5 block text-[0.9375rem] font-semibold leading-snug text-slate-200">
                  {noteFor(site)}
                </span>
              )}
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The rest, one open row per field: its picture, then every site with one short line. Nothing is folded away. */
export function SiteGroups({ groups }: { groups: typeof siteGroups }) {
  return (
    <div className="border-b border-slate-700">
      {groups.map(({ id, label, sites }) => (
        <div
          key={id}
          className="grid gap-x-12 gap-y-7 border-t border-slate-700 py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:py-11"
        >
          <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-4 lg:block">
            <span className="block overflow-hidden rounded-xl bg-art lg:rounded-2xl">
              <Image
                src={`/art/${id}.webp`}
                alt=""
                width={960}
                height={640}
                sizes="(min-width: 1024px) 270px, 120px"
                className="w-full"
              />
            </span>
            <h3 className="text-balance-pro font-display text-2xl font-bold leading-tight tracking-[-0.025em] text-slate-100 lg:mt-4">
              {label}
            </h3>
          </div>
          <ul className="grid content-start gap-x-10 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {sites.map((site) => (
              <li key={site.id}>
                <a {...linkTo(site)} className="group/site block min-h-11">
                  <span className={`block ${titleClass}`}>{site.title}</span>
                  <span className="text-pretty-pro mt-0.5 block text-[0.9375rem] leading-snug text-slate-400">
                    {site.tagline}
                  </span>
                  {noteFor(site) && (
                    <span className="mt-0.5 block text-[0.9375rem] leading-snug text-slate-200">{noteFor(site)}</span>
                  )}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
