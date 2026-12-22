import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import ContributionChart from "@/components/contribution-chart";
import Hero from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import SectionShell from "@/components/section-shell";
import {
  alsoBuilding,
  buildingNow,
  careerTimeline,
  consultingOfferings,
  consultingPitch,
  contributionYear,
  endorsements,
  featuredSites,
  heroStats,
  mathFilms,
  openSourceContent,
  products,
  siteConfig,
  tldrFlywheelTools,
  tldrToolStarsFetchedAt,
  writingHighlights,
  type Endorsement,
  type Product,
  type Stat,
} from "@/lib/content";
import { formatStarCountFull } from "@/lib/format-stars";
import { fetchGitHubStats, formatStarsDisplay } from "@/lib/github-stats";
import { cn } from "@/lib/utils";
import headshot from "@/public/jeff_emanuel_headshot.webp";

const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  jobTitle: "Founder & CEO",
  worksFor: {
    "@type": "Organization",
    name: "Lumera Network",
  },
  url: "https://jeffreyemanuel.com",
  sameAs: [
    siteConfig.social.x,
    siteConfig.social.github,
    siteConfig.social.linkedin,
  ],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Reed College",
  },
  knowsAbout: [
    "AI Agents",
    "Markets",
    "Software Engineering",
    "Mathematics",
    "Finance",
    "Rust",
    "Databases",
    "Simulation",
  ],
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The lead quote first, then the two that speak to finance and engineering together, then reach. */
const PROOF_IDS = ["levine-nvidia", "willison-nvidia", "steve-yegge", "naval-ravikant"];
const proof = PROOF_IDS.map((id) => endorsements.find((e) => e.id === id)).filter(
  (e): e is Endorsement => e !== undefined
);

/** The two essays about markets first; the rest follow in their usual order. */
const LEAD_ESSAYS = ["/writing/the_short_case_for_nvda", "/writing/barra-factor-model"];

function ProductPanel({ product }: { product: Product }) {
  const { look } = product;
  const link = { href: product.href, target: "_blank", rel: "noopener", "data-cta": `product-${product.id}` };

  return (
    <article
      className="dark flex flex-col overflow-hidden rounded-3xl"
      style={{ background: look.panel, "--site-focus-ring": "#ffffff" } as CSSProperties}
    >
      <div className="flex grow flex-col p-6 sm:p-8">
        <p className="text-[0.9375rem] leading-snug text-white/85">
          <span className="block text-lg font-bold text-white">{product.name}</span>
          {product.audience}
        </p>
        <h3 className="text-balance-pro mt-6 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-white xl:text-4xl">
          {product.headline}
        </h3>
        <p className="text-pretty-pro mt-4 leading-relaxed text-white/90">{product.description}</p>
        <div className="mt-auto pt-7">
          <p className="font-semibold text-white">{product.price}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a {...link} className="btn-solid" style={{ background: look.button, color: look.buttonText }}>
              {product.cta}
              <span className="sr-only"> at {product.domain} (opens in a new tab)</span>
            </a>
            <a
              href={product.secondary.href}
              target="_blank"
              rel="noopener"
              data-cta={`product-${product.id}-secondary`}
              className="inline-flex min-h-11 items-center font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
            >
              {product.secondary.label}
              <span className="sr-only"> for {product.name} (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
      {/* The product itself, running off the panel's corner. The button above is the accessible link. */}
      <a {...link} tabIndex={-1} aria-hidden="true" className="ml-6 block overflow-hidden rounded-tl-2xl sm:ml-8">
        <Image
          src={product.image.src}
          alt=""
          width={product.image.width}
          height={product.image.height}
          sizes="(min-width: 1024px) 560px, 130vw"
          className="aspect-[4/3] w-full object-cover object-left-top"
        />
      </a>
    </article>
  );
}

function Quote({ item, lead = false }: { item: Endorsement; lead?: boolean }) {
  const attribution = [item.author.name, item.author.company].filter(Boolean).join(", ");
  return (
    <figure className={cn(lead && "lg:col-span-3")}>
      <blockquote
        className={cn(
          "font-display text-white",
          lead
            ? "text-balance-pro text-3xl font-bold leading-[1.1] tracking-[-0.025em] sm:text-5xl"
            : "text-pretty-pro text-lg font-medium leading-snug"
        )}
      >
        <p>&ldquo;{item.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-3 text-[0.9375rem] font-semibold">
        {item.source.url ? (
          <a
            href={item.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-current/40 underline-offset-4 hover:decoration-current"
          >
            {attribution}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          attribution
        )}
      </figcaption>
    </figure>
  );
}

export default async function HomePage() {
  const published = writingHighlights.filter((item) => !item.draft);
  const essays = [
    ...LEAD_ESSAYS.flatMap((href) => published.filter((item) => item.href === href)),
    ...published.filter((item) => !LEAD_ESSAYS.includes(item.href)),
  ].slice(0, 8);
  const openSourceTools = openSourceContent.tools.flatMap(({ id, summary }) => {
    const tool = tldrFlywheelTools.find((t) => t.id === id);
    return tool ? [{ id, summary, name: tool.name, stars: tool.stars ?? 0 }] : [];
  });
  const mostCommits = Math.max(...buildingNow.projects.map((project) => project.commits));

  // Fetch live stats
  const githubStats = await fetchGitHubStats();
  const liveStats: Stat[] = heroStats.map((stat) => {
    if (stat.label === "GitHub Stars") {
      // The committed count carries its own "as of" month; a live one needs none.
      return githubStats
        ? { ...stat, value: formatStarsDisplay(githubStats.totalStars), asOf: undefined }
        : stat;
    }
    return stat;
  });
  liveStats.splice(2, 0, { label: "Live sites", value: `${featuredSites.length}` });

  return (
    <>
      <JsonLd data={PERSON_SCHEMA} />
      <Hero stats={liveStats} />

      <SectionShell id="projects" title="And that's only what has a website">
        <p className="font-display text-2xl font-semibold leading-snug tracking-[-0.015em] text-slate-500 sm:text-3xl sm:leading-snug lg:text-4xl lg:leading-[1.3]">
          Also in progress:{" "}
          {alsoBuilding.map(({ label, href }, index) => (
            <span key={href}>
              {index === alsoBuilding.length - 1 && "and "}
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-100 decoration-brand decoration-2 underline-offset-[0.18em] hover:underline"
              >
                {label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {index === alsoBuilding.length - 1 ? "." : ", "}
            </span>
          ))}
        </p>
        <Link href="/projects" className="btn-secondary mt-9">
          Browse every project
        </Link>
      </SectionShell>

      <SectionShell
        id="products"
        title="Three products you can use today"
        kicker="I designed and built each of them, and each has its own site."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          {products.map((product) => (
            <ProductPanel key={product.id} product={product} />
          ))}
        </div>
      </SectionShell>

      <section
        data-section
        id="endorsements"
        aria-labelledby="endorsements-heading"
        className="light band-hot scroll-mt-16"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <h2 id="endorsements-heading" className="max-w-3xl text-xl font-semibold leading-snug sm:text-2xl">
            In January 2025 I published the short case for Nvidia. Two days later its market value fell by about
            <span
              className="my-3 block font-display font-extrabold leading-[0.9] tracking-[-0.055em] sm:-ml-1.5"
              style={{ fontSize: "clamp(3.75rem, 14.5vw, 13rem)" }}
            >
              $600&nbsp;billion
            </span>
          </h2>
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <p className="text-pretty-pro max-w-2xl text-lg leading-relaxed">
              It was then the largest one-day drop in stock market history, and the essay is widely credited with
              contributing to it.
            </p>
            <p className="flex flex-wrap gap-x-7 font-semibold">
              <Link
                href="/writing/the_short_case_for_nvda"
                className="inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:no-underline"
              >
                Read the essay
              </Link>
              <Link
                href="/nvidia-story"
                className="inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:no-underline"
              >
                How that week unfolded
              </Link>
            </p>
          </div>
          <div className="mt-14 grid gap-x-10 gap-y-10 border-t-2 border-[#1a0800] pt-10 md:mt-20 lg:grid-cols-3">
            {proof.map((item, index) => (
              <Quote key={item.id} item={item} lead={index === 0} />
            ))}
          </div>
        </div>
      </section>

      <section
        data-section
        id="consulting"
        aria-labelledby="consulting-heading"
        className="scroll-mt-16 bg-slate-900"
      >
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-8">
          <Image
            src={headshot}
            alt={`${siteConfig.name} in a grey jacket`}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-square w-full rounded-3xl object-cover object-[50%_18%] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:max-h-[44rem]"
          />
          <div className="self-center">
            <h2
              id="consulting-heading"
              className="text-balance-pro font-display font-extrabold leading-[1.02] tracking-[-0.035em] text-slate-100"
              style={{ fontSize: "clamp(2rem, 4.4vw, 3.5rem)" }}
            >
              {consultingPitch.title}
            </h2>
            <p className="text-pretty-pro mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
              {consultingPitch.intro}
            </p>
            <ul className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {consultingOfferings.map((offering) => (
                <li key={offering.title}>
                  <h3 className="text-lg font-bold leading-snug text-slate-100">{offering.title}</h3>
                  <p className="text-pretty-pro mt-1.5 leading-relaxed text-slate-400">{offering.summary}</p>
                </li>
              ))}
            </ul>
            <Link href="/consulting" data-cta="home-consulting" className="btn-primary mt-10">
              Work with me
            </Link>
          </div>
        </div>
      </section>

      <SectionShell
        id="pace"
        title="This is what a year of it looks like"
        kicker="One bar for each day of GitHub contributions. It's what running ten or more agents at a time, every day, adds up to."
      >
        <ContributionChart
          start={contributionYear.start}
          total={contributionYear.total}
          daily={contributionYear.daily}
        />

        <h3 className="mt-16 font-display text-2xl font-bold tracking-tight text-slate-100">
          Busiest in the two weeks to {formatDate(buildingNow.end)}
        </h3>
        <ul className="mt-6 grid gap-x-12 gap-y-5 md:grid-cols-2">
          {buildingNow.projects.map((project, index) => (
            <li key={project.href}>
              <a href={project.href} target="_blank" rel="noopener noreferrer" className="group block">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-slate-100 underline-offset-4 group-hover:underline">
                    {project.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                  <span className="text-right text-[0.9375rem] text-slate-400">
                    {project.commits.toLocaleString("en-US")} commits
                    <span className="hidden lg:inline">, +{project.linesAdded.toLocaleString("en-US")} lines</span>
                  </span>
                </span>
                <span
                  className="mt-2 block h-2.5 rounded-full"
                  style={{
                    width: `${(project.commits / mostCommits) * 100}%`,
                    background: `var(--spectrum-${(index % 6) + 1})`,
                  }}
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell id="open-source" title={openSourceContent.title}>
        <div className="grid gap-x-16 gap-y-4 text-lg leading-relaxed text-slate-300 lg:grid-cols-2">
          {openSourceContent.body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="text-pretty-pro">
              {paragraph}
            </p>
          ))}
        </div>

        <ul className="mt-10 grid gap-x-16 gap-y-7 lg:grid-cols-2">
          {openSourceTools.map((tool, index) => (
            <li key={tool.id}>
              <Link
                href={`/tldr#tool-card-${tool.id}`}
                className="group grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[9rem_minmax(0,1fr)]"
              >
                <span
                  className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] sm:text-5xl"
                  style={{ color: `var(--spectrum-${(index % 6) + 1})` }}
                >
                  {formatStarCountFull(tool.stars)}
                  <span className="sr-only"> stars: </span>
                </span>
                <span>
                  <span className="block text-lg font-bold leading-snug text-slate-100 underline-offset-4 group-hover:underline">
                    {tool.name}
                  </span>
                  <span className="text-pretty-pro mt-0.5 block leading-snug text-slate-400">{tool.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/tldr" className="btn-secondary">
            See all {tldrFlywheelTools.length} flywheel tools
          </Link>
          {tldrToolStarsFetchedAt && (
            <p className="text-[0.9375rem] text-slate-500">Figures are GitHub stars, {formatDate(tldrToolStarsFetchedAt)}</p>
          )}
        </div>
      </SectionShell>

      <SectionShell
        id="films"
        title="Math, animated"
        kicker={`I also make narrated 4K math explainers, ${mathFilms.count} so far, with my own animation engine, FrankenManim.`}
        aside={
          <a href={mathFilms.channel} target="_blank" rel="noopener" className="btn-secondary">
            Watch them all on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
        className="md:pb-12"
      />
      <ul className="grid grid-cols-2 gap-2 px-2 pb-12 sm:gap-2.5 sm:px-2.5 md:pb-20 lg:grid-cols-3">
        {mathFilms.featured.map((film, index) => {
          const large = index === 0;
          return (
            <li
              key={film.id}
              className={cn(
                "aspect-video self-stretch justify-self-stretch",
                large && "col-span-2 row-span-2",
                // Two columns leave the sixth film alone on its row; let it fill the row.
                index === mathFilms.featured.length - 1 && "max-lg:col-span-2"
              )}
            >
              <a
                href={`https://www.youtube.com/watch?v=${film.id}`}
                target="_blank"
                rel="noopener"
                data-cta="film"
                className="dark group relative block h-full overflow-hidden rounded-xl bg-slate-900"
              >
                <Image
                  src={`/sites/films/${film.id}.webp`}
                  alt=""
                  fill
                  sizes={large ? "(min-width: 1024px) 67vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span
                  className={cn(
                    "tile-scrim absolute inset-x-0 bottom-0 flex items-end gap-2.5 text-white",
                    large ? "px-4 pb-4 pt-16 sm:px-6 sm:pb-6" : "px-3 pb-2.5 pt-9 sm:px-4 sm:pb-3.5"
                  )}
                >
                  <Play
                    className={cn("mb-0.5 shrink-0 fill-current", large ? "size-6 sm:size-8" : "hidden size-4 sm:block")}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "text-balance-pro font-bold leading-tight",
                      large ? "text-xl tracking-[-0.02em] sm:text-4xl" : "text-[0.8125rem] sm:text-lg"
                    )}
                  >
                    {film.title}
                    <span className="sr-only"> (opens on YouTube in a new tab)</span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <SectionShell
        id="writing"
        title="Essays and research notes"
        kicker="On markets, AI and the history of ideas."
      >
        <ul className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {essays.map((essay) => (
            <li key={essay.href}>
              <Link href={essay.href} className="group block">
                <span className="text-balance-pro block font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline sm:text-3xl">
                  {essay.title}
                </span>
                <span className="text-pretty-pro mt-2 block leading-relaxed text-slate-400">{essay.blurb}</span>
                <time dateTime={essay.date} className="mt-2 block text-[0.9375rem] text-slate-500">
                  {formatDate(essay.date)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/writing" className="btn-secondary mt-10">
          All writing
        </Link>
      </SectionShell>

      <SectionShell
        id="timeline"
        title="A decade on the buy side, then software"
        kicker="Seven funds, a math degree, and since 2021 my own company."
      >
        <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {careerTimeline.map((item) => (
            <li key={`${item.org}-${item.period}`}>
              <span className="block text-lg font-bold leading-snug text-slate-100">{item.org}</span>
              <span className="mt-0.5 block text-[0.9375rem] text-slate-400">
                {item.title}, {item.period}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/about" className="btn-secondary">
            More about me
          </Link>
          <a
            href="https://lumera.io"
            target="_blank"
            rel="noopener"
            className="link-brand inline-flex min-h-11 items-center"
          >
            Lumera Network
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </SectionShell>
    </>
  );
}
