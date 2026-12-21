import Image from "next/image";
import type { FeaturedSite } from "@/lib/content";
import { cn } from "@/lib/utils";

interface FeaturedSitesProps {
  sites: FeaturedSite[];
  className?: string;
}

const siteName = "font-semibold text-slate-100 decoration-brand underline-offset-4 group-hover:underline";

/**
 * The dedicated project sites. Those marked `preview` in lib/content.ts lead
 * with their share image; the rest are a plain index. His own sites, so the
 * links carry no noreferrer: they can see the visit came from here.
 */
export default function FeaturedSites({ sites, className }: FeaturedSitesProps) {
  const withPreview = sites.filter((site) => site.preview);
  const indexed = sites.filter((site) => !site.preview);

  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-3">
        {withPreview.map((site) => (
          <li key={site.id}>
            <a href={site.url} target="_blank" rel="noopener" className="group block">
              <span className="relative block aspect-[1.91/1] overflow-hidden rounded-lg border border-slate-700 bg-slate-900 transition-colors group-hover:border-slate-600">
                {/* Through the proxy: same-origin, cached, and resized to the slot. */}
                <Image
                  src={`/api/og-image?url=${encodeURIComponent(site.ogImage)}`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 390px, 50vw"
                  className="object-cover"
                />
              </span>
              <span className={cn(siteName, "mt-3 block text-[0.9375rem] sm:text-base")}>{site.title}</span>
              <span className="text-pretty-pro mt-1 hidden text-[0.9375rem] leading-relaxed text-slate-400 sm:block">
                {site.tagline}
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <ul className="mt-10 grid gap-x-10 border-b border-slate-700 sm:mt-14 sm:grid-cols-2 sm:border-b-0 lg:grid-cols-4">
        {indexed.map((site) => (
          <li key={site.id} className="border-t border-slate-700">
            <a href={site.url} target="_blank" rel="noopener" className="group block h-full py-3 sm:py-4">
              <span className={siteName}>{site.title}</span>
              <span className="text-pretty-pro mt-1 hidden text-[0.9375rem] leading-relaxed text-slate-400 sm:block">
                {site.tagline}
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
