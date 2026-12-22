import Image from "next/image";
import Link from "next/link";
import StatsGrid from "@/components/stats-grid";
import { heroContent, heroStats, type Stat } from "@/lib/content";
import works from "@/public/art/works.webp";

interface HeroProps {
  stats?: Stat[];
}

/**
 * Homepage opening: one sentence and one picture of it. The picture's own
 * background is the dark canvas colour, so in dark mode it has no edges and the
 * intro sits in its empty sky; in light mode it is a dark band. Phones crop to
 * the joint being welded, because the whole machine would be an inch tall.
 */
export default function Hero({ stats = heroStats }: HeroProps) {
  return (
    <section data-section aria-labelledby="hero-heading" className="overflow-hidden bg-slate-950 pt-28 md:pt-32">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1
          id="hero-heading"
          className="text-balance-pro font-display font-extrabold leading-[1.02] tracking-[-0.04em] text-slate-100"
          style={{ fontSize: "clamp(2.625rem, 5.2vw, 4.75rem)" }}
        >
          {heroContent.title}
        </h1>
        <p className="text-pretty-pro mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{heroContent.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={heroContent.primaryCta.href} data-cta="hero" className="btn-primary">
            {heroContent.primaryCta.label}
          </Link>
          <a href={heroContent.secondaryCta.href} data-cta="hero-products" className="btn-secondary">
            {heroContent.secondaryCta.label}
          </a>
        </div>
      </div>

      <div className="mt-10 overflow-hidden bg-art dark:max-sm:mt-1 dark:lg:-mt-24">
        <Image
          src={works}
          alt="A crew of small robots building one long machine that is a steam locomotive at one end, then an aircraft wing, a grand piano and a telescope"
          preload
          sizes="(min-width: 640px) 100vw, 60rem"
          className="mx-auto h-80 w-full max-w-[120rem] object-cover object-[55%_50%] max-sm:-mt-14 sm:h-auto"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 md:pt-14 lg:px-8">
        <StatsGrid stats={stats} className="grid-cols-2 sm:grid-cols-4" />
      </div>
    </section>
  );
}
