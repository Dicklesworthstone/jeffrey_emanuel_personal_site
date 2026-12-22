import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import ContributionChart from "@/components/contribution-chart";
import { SiteGroups, SiteTiles } from "@/components/featured-sites";
import Hero from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import NotableStargazers, { getNotableStargazers, STARGAZERS_SHOWN } from "@/components/notable-stargazers";
import SectionShell, { SectionSubhead } from "@/components/section-shell";
import {
  alsoBuilding,
  buildingNow,
  careerTimeline,
  consultingOfferings,
  consultingPitch,
  contributionYear,
  endorsements,
  heroStats,
  industryEngines,
  liveSites,
  mathFilms,
  openSourceContent,
  products,
  siteConfig,
  siteGroups,
  tldrFlywheelTools,
  tldrToolStarsFetchedAt,
  ventures,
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

/** How many of the busiest repositories the sentence beside the tools names. */
const BUSIEST_SHOWN = 5;

const stargazers = getNotableStargazers();

function ProductPanel({ product }: { product: Product }) {
  const link = { href: product.href, target: "_blank", rel: "noopener", "data-cta": `product-${product.id}` };

  return (
    <article
      className="dark flex flex-col overflow-hidden rounded-3xl"
      style={{ background: product.panel, "--site-focus-ring": "#ffffff" } as CSSProperties}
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
            <a {...link} className="btn-solid">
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
      {/* The product itself, running off the panel's corner. The button above is the accessible link.
          Multiplied onto cream, so a white screen reads as paper instead of glaring. */}
      <a
        {...link}
        tabIndex={-1}
        aria-hidden="true"
        className="isolate ml-6 block overflow-hidden rounded-tl-2xl bg-[#f4ebdc] sm:ml-8"
      >
        <Image
          src={product.image}
          alt=""
          width={1280}
          height={800}
          sizes="(min-width: 1280px) 576px, (min-width: 768px) 50vw, 130vw"
          className="aspect-[4/3] w-full object-cover object-left-top mix-blend-multiply md:aspect-[16/9]"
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

/** "a, b and c" as links, for the two places this page names repositories in a sentence. */
function RepoList({ items }: { items: readonly { label: string; href: string }[] }) {
  return items.map(({ label, href }, index) => (
    <span key={href}>
      {index > 0 && (index === items.length - 1 ? " and " : ", ")}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-slate-200 underline decoration-slate-600 underline-offset-4 hover:decoration-brand"
      >
        {label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </span>
  ));
}

export default async function HomePage() {
  const published = writingHighlights.filter((item) => !item.draft);
  const essays = [
    ...LEAD_ESSAYS.flatMap((href) => published.filter((item) => item.href === href)),
    ...published.filter((item) => !LEAD_ESSAYS.includes(item.href)),
  ].slice(0, 6);
  const openSourceTools = openSourceContent.tools.flatMap(({ id, summary }) => {
    const tool = tldrFlywheelTools.find((t) => t.id === id);
    return tool ? [{ id, summary, name: tool.name, stars: tool.stars ?? 0 }] : [];
  });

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
  liveStats.splice(2, 0, { label: "Live sites", value: `${products.length + liveSites.length}` });

  return (
    <>
      <JsonLd data={PERSON_SCHEMA} />
      <Hero stats={liveStats} />

      <SectionShell
        id="products"
        title="Products you can use today"
        kicker="I designed and built each of them, and each has its own site."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {products.map((product) => (
            <ProductPanel key={product.id} product={product} />
          ))}
        </div>
        <SectionSubhead as="h3" className="mb-8 mt-16 sm:text-3xl md:mt-20">
          Also open for business
        </SectionSubhead>
        <SiteTiles sites={ventures} />
      </SectionShell>

      <SectionShell
        id="industries"
        title="Software built for one industry at a time"
        kicker="Open-source engines, most of them running live in your browser. Several are still early, and each site says how far along it is."
      >
        <SiteTiles sites={industryEngines} />
        <p className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
          <span className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-100">
            Want one for your industry?
          </span>
          <Link href="/consulting" data-cta="home-industries" className="btn-primary">
            Work with me
          </Link>
        </p>
      </SectionShell>

      <section
        data-section
        id="endorsements"
        aria-labelledby="endorsements-heading"
        className="light band-hot mt-8 scroll-mt-16"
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

      <SectionShell id="consulting" title={consultingPitch.title} kicker={consultingPitch.intro} className="md:pt-28">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          <Image
            src={headshot}
            alt={`${siteConfig.name} in a grey jacket`}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-square w-full rounded-2xl object-cover object-[50%_18%] sm:aspect-[16/10] lg:aspect-square"
          />
          <div>
            <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {consultingOfferings.map((offering) => (
                <li key={offering.title}>
                  <h3 className="text-lg font-semibold leading-snug text-slate-100">{offering.title}</h3>
                  <p className="text-pretty-pro mt-1.5 leading-relaxed text-slate-400">{offering.summary}</p>
                </li>
              ))}
            </ul>
            <Link href="/consulting" data-cta="home-consulting" className="btn-primary mt-10">
              Work with me
            </Link>
          </div>
        </div>
      </SectionShell>

      <SectionShell id="projects" title="Everything else, so far">
        <SiteGroups groups={siteGroups} />
        <p className="text-pretty-pro mt-9 max-w-3xl leading-relaxed text-slate-400">
          On GitHub, with no site yet: <RepoList items={alsoBuilding} />.
        </p>
        <Link href="/projects" className="btn-secondary mt-6">
          Browse every project
        </Link>
      </SectionShell>

      <SectionShell id="open-source" title={openSourceContent.title} kicker={openSourceContent.body}>
        <ContributionChart
          start={contributionYear.start}
          total={contributionYear.total}
          daily={contributionYear.daily}
        />
        <p className="text-pretty-pro mt-6 max-w-3xl leading-relaxed text-slate-400">
          Busiest in the two weeks to {formatDate(buildingNow.end)}:{" "}
          <RepoList
            items={buildingNow.projects.slice(0, BUSIEST_SHOWN).map(({ name, href }) => ({ label: name, href }))}
          />
          .
        </p>
        <ul className="mt-12 grid gap-x-16 border-b border-slate-700 md:grid-cols-2">
          {openSourceTools.map((tool) => (
            <li key={tool.id} className="border-t border-slate-700">
              <Link
                href={`/tldr#tool-card-${tool.id}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 py-3.5"
              >
                <span>
                  <span className="block font-semibold leading-snug text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline">
                    {tool.name}
                  </span>
                  <span className="text-pretty-pro mt-0.5 block text-[0.9375rem] leading-snug text-slate-400">
                    {tool.summary}
                  </span>
                </span>
                <span className="text-lg font-semibold text-slate-100">
                  {formatStarCountFull(tool.stars)}
                  <span className="sr-only"> stars</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/tldr" className="btn-secondary">
            See all {tldrFlywheelTools.length} flywheel tools
          </Link>
          {tldrToolStarsFetchedAt && (
            <p className="text-[0.9375rem] text-slate-500">GitHub stars, {formatDate(tldrToolStarsFetchedAt)}</p>
          )}
        </div>
        <SectionSubhead as="h3" className="mb-8 mt-16 md:mt-20">
          {formatStarCountFull(stargazers.total)} people have starred my projects, including
        </SectionSubhead>
        <NotableStargazers people={stargazers.people.slice(0, STARGAZERS_SHOWN)} className="md:grid-cols-3 lg:grid-cols-4" />
      </SectionShell>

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

        <div
          id="films"
          className="mt-16 grid scroll-mt-24 gap-x-16 gap-y-6 border-t border-slate-700 pt-10 md:mt-20 md:grid-cols-2"
        >
          <div>
            <SectionSubhead as="h3">Math, animated</SectionSubhead>
            <p className="text-pretty-pro mt-3 max-w-lg leading-relaxed text-slate-400">
              I also make narrated 4K math explainers, {mathFilms.count} so far, with my own animation engine,
              FrankenManim.
            </p>
            <a href={mathFilms.channel} target="_blank" rel="noopener" className="btn-secondary mt-6">
              Watch them all on YouTube
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div>
            <ul>
              {mathFilms.featured.map((film) => (
                <li key={film.id}>
                  <a
                    href={`https://www.youtube.com/watch?v=${film.id}`}
                    target="_blank"
                    rel="noopener"
                    data-cta="film"
                    className="group flex min-h-11 items-baseline gap-3 py-2"
                  >
                    <Play className="size-3.5 shrink-0 fill-current text-brand" aria-hidden="true" />
                    <span className="text-pretty-pro font-medium leading-snug text-slate-200 decoration-brand decoration-2 underline-offset-4 group-hover:underline">
                      {film.title}
                      <span className="sr-only"> (opens on YouTube in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SectionShell>

      <SectionShell
        id="timeline"
        title="A decade on the buy side, then software"
        kicker="Seven funds, a math degree, and since 2021 my own company."
      >
        <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {careerTimeline.map((item) => (
            <li key={`${item.org}-${item.period}`}>
              <span className="block font-semibold leading-snug text-slate-100">{item.org}</span>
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
