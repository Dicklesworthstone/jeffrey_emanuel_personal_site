import { Eyebrow } from "@/components/section-shell";
import StatsGrid from "@/components/stats-grid";
import { cn } from "@/lib/utils";
import { tldrPageData, tldrToolStarsFetchedAt } from "@/lib/content";

// "Sep 2026" caption for the star total, which is a committed snapshot rather
// than a live figure. Pinned locale + UTC so server and client agree.
const STARS_AS_OF = tldrToolStarsFetchedAt
  ? new Date(tldrToolStarsFetchedAt).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
  : null;

interface TldrHeroProps {
  className?: string;
  id?: string;
}

/** Page title for /tldr: what the flywheel is, its size, and the two ways into it. */
export function TldrHero({ className, id }: TldrHeroProps) {
  const { hero } = tldrPageData;

  return (
    <section
      id={id}
      className={cn("mx-auto max-w-7xl px-4 pb-12 pt-28 sm:px-6 md:pb-16 md:pt-36 lg:px-8", className)}
    >
      <p className="mb-3">
        {/* Data eyebrow derived from the tool list; falls back to the generic label */}
        <Eyebrow>{hero.eyebrow ?? "Open Source Ecosystem"}</Eyebrow>
      </p>
      <h1
        className="text-balance-pro font-display font-extrabold leading-[1.02] tracking-[-0.035em] text-slate-100"
        style={{ fontSize: "clamp(2.75rem, 6.2vw, 5.25rem)" }}
      >
        {hero.title}{" "}
        <span className="block">
          <span className="text-spectrum">{hero.subtitle}</span>
        </span>
      </h1>
      <p className="text-pretty-pro mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 md:text-xl">
        {hero.description}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#get-started" className="btn-secondary">
          Install the flywheel
        </a>
        <a href="#core-tools" className="link-brand inline-flex min-h-11 items-center">
          Browse the tools
        </a>
      </div>

      <StatsGrid
        className="mt-12 grid-cols-2 sm:grid-cols-3 md:mt-16"
        stats={hero.stats.map((stat) => ({
          ...stat,
          asOf: stat.label === "GitHub Stars" && STARS_AS_OF ? `as of ${STARS_AS_OF}` : undefined,
        }))}
      />
    </section>
  );
}

export default TldrHero;
