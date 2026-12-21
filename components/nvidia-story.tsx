import Link from "next/link";
import { MarketCapDrop } from "@/components/market-cap-drop";
import { NvidiaPodcastSection } from "@/components/nvidia-podcast-section";
import { NvidiaQuoteWall } from "@/components/nvidia-quote-wall";
import { NvidiaStoryTimeline } from "@/components/nvidia-story-timeline";
import SectionShell, { Eyebrow } from "@/components/section-shell";
import { nvidiaStoryData } from "@/lib/content";
import { formatDate } from "@/lib/utils";

const { hero, stats } = nvidiaStoryData;

const ESSAY_FACTS = [
  { label: "Published", value: formatDate(stats.publishDate) },
  { label: "Length", value: `${stats.essayWordCount.toLocaleString("en-US")} words` },
  { label: "Subject", value: "Markets & AI" },
  { label: "Shared by", value: "Chamath & Naval" },
];

export function NvidiaStory() {
  return (
    // ClientShell already renders the page's single <main id="main-content">
    <>
      <section
        aria-label={hero.headline}
        className="mx-auto max-w-7xl px-4 pb-12 pt-28 sm:px-6 md:pb-16 md:pt-36 lg:px-8"
      >
        <p className="mb-3">
          <Eyebrow>
            <time dateTime={stats.dropDate}>{formatDate(stats.dropDate)}</time>
          </Eyebrow>
        </p>
        <h1
          className="text-balance-pro font-display font-semibold leading-[1.06] tracking-tight text-slate-100"
          style={{ fontSize: "clamp(2.5rem, 5.5vw, 4.25rem)" }}
        >
          {hero.headline}
        </h1>
        <p className="text-pretty-pro mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 md:text-xl">
          {hero.subheadline}
        </p>
        <div className="mt-8">
          <Link href={hero.essayUrl} className="btn-secondary">
            Read the Essay
          </Link>
        </div>

        <MarketCapDrop className="mt-12 md:mt-16" />
      </section>

      <SectionShell
        id="essay"
        title="The Short Case for Nvidia Stock"
        kicker="A deep dive into how AI economics, models like DeepSeek, and GPU supply can collide with valuation narratives. Explores the potential reflexivity of the AI capex cycle."
        layout="split"
        aside={
          <Link href={hero.essayUrl} className="link-brand inline-flex min-h-11 items-center text-lg">
            Read Essay
          </Link>
        }
      >
        <dl className="border-b border-slate-700">
          {ESSAY_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 border-t border-slate-700 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-8"
            >
              <dt className="text-[0.9375rem] leading-7 text-slate-400">{fact.label}</dt>
              <dd className="text-lg tabular-nums text-slate-100">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </SectionShell>

      <NvidiaStoryTimeline />
      <NvidiaQuoteWall />
      <NvidiaPodcastSection />

      <SectionShell
        id="aftermath"
        title="The Story Continues"
        kicker="The questions raised about AI infrastructure economics, efficiency breakthroughs, and competitive dynamics remain relevant as the industry evolves. Jeffrey continues to analyze markets and build tools for the AI era."
        aside={
          // Not the filled button: the footer's consulting band sits right below.
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/consulting" data-cta="nvidia-consulting" className="btn-secondary">
              Work with Jeffrey
            </Link>
            <Link href="/writing" className="link-brand inline-flex min-h-11 items-center">
              Read More Essays
            </Link>
          </div>
        }
      />
    </>
  );
}

export default NvidiaStory;
