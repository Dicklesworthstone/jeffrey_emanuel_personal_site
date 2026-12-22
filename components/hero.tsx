import Image from "next/image";
import Link from "next/link";
import FeaturedSites from "@/components/featured-sites";
import StatsGrid from "@/components/stats-grid";
import { featuredSites, heroContent, heroStats, siteConfig, siteFields, type Stat } from "@/lib/content";
import headshot from "@/public/jeff_emanuel_headshot_192.webp";

interface HeroProps {
  stats?: Stat[];
}

/**
 * Homepage opening: one sentence about the work, then the work itself, starting
 * above the fold. Wide screens fit the numbers beside the intro; narrower ones
 * put them after the wall, so the pictures come first. The outer grid columns
 * are the page margins, which only the wall spans. (Don't size it with vw or cqw:
 * vw counts the scrollbar, and Safari resolves cqw too late, so links from other
 * pages to `/#products` overshoot.)
 */
export default function Hero({ stats = heroStats }: HeroProps) {
  const [before, after] = heroContent.title.split(heroContent.titleAccent);

  return (
    <section data-section aria-labelledby="hero-heading" className="bg-slate-950 pb-4 pt-[5.5rem] md:pt-[6.5rem]">
      {/* The two inner columns add up to max-w-7xl less its padding, like every other section. */}
      <div className="grid grid-cols-[1rem_minmax(0,1fr)_1rem] sm:grid-cols-[1.5rem_minmax(0,1fr)_1.5rem] lg:grid-cols-[minmax(2rem,1fr)_minmax(0,46rem)_minmax(0,30rem)_minmax(2rem,1fr)] lg:items-end">
        <h1
          id="hero-heading"
          className="col-start-2 font-display font-extrabold leading-[0.98] tracking-[-0.045em] text-slate-100 lg:col-end-4"
          style={{ fontSize: "clamp(2.75rem, 6.7vw, 6rem)" }}
        >
          {before}
          <span className="text-spectrum">{heroContent.titleAccent}</span>
          {after}
        </h1>

        <div className="col-start-2 mt-6 md:mt-9 lg:row-start-2">
          <div className="flow-root sm:flex sm:gap-5">
            <Image
              src={headshot}
              alt={`Portrait of ${siteConfig.name}`}
              sizes="64px"
              className="float-left mb-1 mr-4 size-14 rounded-full object-cover sm:m-0 sm:size-16 sm:shrink-0"
            />
            <p className="text-pretty-pro max-w-2xl text-lg leading-relaxed text-slate-300">{heroContent.intro}</p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:pl-[5.25rem]">
            <Link href={heroContent.primaryCta.href} data-cta="hero" className="btn-primary max-sm:px-3">
              {heroContent.primaryCta.label}
            </Link>
            <a href={heroContent.secondaryCta.href} data-cta="hero-products" className="btn-secondary max-sm:px-3">
              {heroContent.secondaryCta.label}
            </a>
          </div>
        </div>

        <div className="col-span-full mt-7 min-w-0 md:mt-10 lg:row-start-3">
          <FeaturedSites sites={featuredSites} fields={siteFields} />
        </div>

        <StatsGrid
          stats={stats}
          className="col-start-2 mt-10 grid-cols-2 sm:grid-cols-4 lg:col-start-3 lg:row-start-2 lg:mt-0 lg:grid-cols-[auto_auto] lg:justify-end lg:gap-x-12"
        />
      </div>
    </section>
  );
}
