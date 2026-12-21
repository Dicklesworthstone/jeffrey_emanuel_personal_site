import Image from "next/image";
import Link from "next/link";
import ContributionChart from "@/components/contribution-chart";
import StatsGrid from "@/components/stats-grid";
import { contributionYear, heroContent, heroStats, siteConfig, type Stat } from "@/lib/content";
import headshot from "@/public/jeff_emanuel_headshot.webp";

interface HeroProps {
  stats?: Stat[];
}

/** Homepage opening: who this is, what to hire them for, and a year of work as evidence. */
export default function Hero({ stats = heroStats }: HeroProps) {
  return (
    <section
      data-section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-7xl bg-slate-950 px-4 pt-24 sm:px-6 md:pt-32 lg:px-8"
    >
      <div className="grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-16 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* One image for both layouts: a thumbnail beside the name on phones, a portrait from lg. */}
        <figure className="flex items-center gap-4 lg:order-2 lg:flex-col lg:items-stretch">
          <Image
            src={headshot}
            alt={`Portrait of ${siteConfig.name}`}
            preload
            sizes="(min-width: 1280px) 320px, (min-width: 1024px) 288px, 64px"
            className="h-16 w-16 rounded-lg object-cover object-[50%_18%] lg:aspect-[4/5] lg:h-auto lg:w-full"
          />
          <figcaption className="text-[0.9375rem] leading-snug text-slate-400">
            <span className="block font-semibold text-slate-100">{siteConfig.name}</span>
            Founder of Lumera Network, former hedge fund analyst
          </figcaption>
        </figure>

        <div className="lg:order-1 lg:self-end">
          <h1
            id="hero-heading"
            className="text-balance-pro font-display font-semibold leading-[1.02] tracking-[-0.022em] text-slate-100"
            style={{ fontSize: "clamp(2.75rem, 6.6vw, 5.5rem)" }}
          >
            {heroContent.title}
          </h1>
          <p className="text-pretty-pro mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 md:text-xl md:leading-relaxed">
            {heroContent.intro}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={heroContent.primaryCta.href} data-cta="hero" className="btn-primary">
              {heroContent.primaryCta.label}
            </Link>
            <a href={heroContent.secondaryCta.href} data-cta="hero-products" className="btn-secondary">
              {heroContent.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>

      <div className="mt-14 lg:mt-20">
        <ContributionChart
          start={contributionYear.start}
          total={contributionYear.total}
          daily={contributionYear.daily}
        />
      </div>

      <StatsGrid stats={stats} className="mt-8" />
    </section>
  );
}
