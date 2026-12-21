import Image from "next/image";
import Link from "next/link";
import FeaturedSites from "@/components/featured-sites";
import Hero from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import SectionShell, { SectionSubhead } from "@/components/section-shell";
import Timeline from "@/components/timeline";
import {
  careerTimeline,
  consultingOfferings,
  endorsements,
  featuredSites,
  heroStats,
  openSourceContent,
  products,
  projects,
  siteConfig,
  tldrFlywheelTools,
  tldrToolStarsFetchedAt,
  writingHighlights,
  type Endorsement,
  type Product,
} from "@/lib/content";
import { formatStarCountFull } from "@/lib/format-stars";
import { fetchGitHubStats, formatStarsDisplay } from "@/lib/github-stats";
import { cn } from "@/lib/utils";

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
  knowsAbout: ["AI Agents", "Markets", "Software Engineering", "Mathematics", "Finance"],
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The lead quote first, then the two that speak to finance and engineering together, then reach. */
const PROOF_IDS = ["levine-nvidia", "willison-nvidia", "steve-yegge", "naval-ravikant"];
const proof = PROOF_IDS.map((id) => endorsements.find((e) => e.id === id)).filter(
  (e): e is Endorsement => e !== undefined
);

/** The essays an investment reader should meet first; the rest follow in their usual order. */
const LEAD_ESSAYS = ["/writing/the_short_case_for_nvda", "/writing/barra-factor-model"];

function Quote({ item, lead = false, wide = lead }: { item: Endorsement; lead?: boolean; wide?: boolean }) {
  const attribution = [item.author.name, item.author.company].filter(Boolean).join(", ");
  return (
    <figure className={cn("border-t border-slate-700 py-6", wide && "sm:col-span-2")}>
      <blockquote
        className={cn(
          "text-pretty-pro font-display text-slate-100",
          lead ? "text-3xl leading-tight tracking-tight sm:text-4xl" : "text-xl leading-snug"
        )}
      >
        <p>&ldquo;{item.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-3 text-[0.9375rem] text-slate-400">
        {item.source.url ? (
          <a
            href={item.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-current"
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

function ProductPanel({ product, wide = false }: { product: Product; wide?: boolean }) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-700 bg-slate-900",
        wide && "lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      )}
    >
      <a
        href={product.href}
        target="_blank"
        rel="noopener"
        data-cta={`product-${product.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className={cn("block border-slate-700", wide ? "border-b lg:order-2 lg:border-b-0 lg:border-l" : "border-b")}
      >
        <Image
          src={product.image.src}
          alt=""
          width={product.image.width}
          height={product.image.height}
          sizes={wide ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 600px, 100vw"}
          className="h-full w-full object-cover object-left-top"
        />
      </a>
      <div className="flex flex-col p-6 sm:p-8 lg:order-1">
        <p className="text-[0.9375rem] text-slate-400">
          <span className="font-semibold text-brand">{product.name}</span>
          <span className="block">{product.audience}</span>
        </p>
        <h3 className="text-balance-pro mt-4 font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100 sm:text-3xl">
          {product.headline}
        </h3>
        <p className="text-pretty-pro mt-3 leading-relaxed text-slate-300">{product.description}</p>
        <ul className="mt-5 space-y-1.5 text-[0.9375rem] text-slate-400">
          {product.points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <span className="mt-[0.65em] h-px w-3 shrink-0 bg-brand" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 lg:mt-auto lg:pt-8">
          <a
            href={product.href}
            target="_blank"
            rel="noopener"
            data-cta={`product-${product.id}`}
            className="btn-secondary"
          >
            {product.cta}
            <span className="sr-only"> at {product.domain} (opens in a new tab)</span>
          </a>
          <span className="font-semibold text-slate-100">{product.price}</span>
          <a
            href={product.secondary.href}
            target="_blank"
            rel="noopener"
            data-cta={`product-${product.id}-secondary`}
            className="link-brand inline-flex min-h-11 items-center text-[0.9375rem]"
          >
            {product.secondary.label}
            <span className="sr-only"> for {product.name} (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const [skills, ...otherProducts] = products;
  const selectedProjects = projects.slice(0, 6);
  const published = writingHighlights.filter((item) => !item.draft);
  const essays = [
    ...LEAD_ESSAYS.flatMap((href) => published.filter((item) => item.href === href)),
    ...published.filter((item) => !LEAD_ESSAYS.includes(item.href)),
  ].slice(0, 7);
  const openSourceTools = openSourceContent.tools.flatMap(({ id, summary }) => {
    const tool = tldrFlywheelTools.find((t) => t.id === id);
    return tool ? [{ id, summary, name: tool.name, stars: tool.stars ?? 0 }] : [];
  });

  // Fetch live stats
  const githubStats = await fetchGitHubStats();
  const liveStats = heroStats.map((stat) => {
    if (stat.label === "GitHub Stars") {
      // Without live GitHub data the committed star count is as frozen as the
      // other hand-updated stats, so label it the same way.
      return githubStats
        ? { ...stat, value: formatStarsDisplay(githubStats.totalStars) }
        : { ...stat, asOf: "Sep 2026" };
    }
    return stat;
  });

  return (
    <>
      <JsonLd data={PERSON_SCHEMA} />
      <Hero stats={liveStats} />

      <SectionShell
        id="endorsements"
        layout="split"
        title="In January 2025 I published the short case for Nvidia"
        kicker="Two days later Nvidia lost about $600 billion of market value in a session, then the largest one-day drop in stock market history. The essay is widely credited with contributing to it."
        aside={
          <p className="flex flex-wrap gap-x-6">
            <Link href="/writing/the_short_case_for_nvda" className="link-brand inline-flex min-h-11 items-center">
              Read the essay
            </Link>
            <Link href="/nvidia-story" className="link-brand inline-flex min-h-11 items-center">
              How that week unfolded
            </Link>
          </p>
        }
      >
        <div className="grid gap-x-10 sm:grid-cols-2">
          {proof.map((item, index) => (
            <Quote key={item.id} item={item} lead={index === 0} wide={index === 0 || index === proof.length - 1} />
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="consulting"
        layout="split"
        title="What firms hire me for"
        kicker="I consult to hedge funds and private equity firms. I know how a research process runs because I worked in one, and I build the agents myself."
        aside={
          <Link href="/consulting" data-cta="home-consulting" className="btn-primary">
            Work with me
          </Link>
        }
      >
        <ul className="border-b border-slate-700">
          {consultingOfferings.map((offering) => (
            <li
              key={offering.title}
              className="grid gap-x-8 gap-y-1.5 border-t border-slate-700 py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <h3 className="font-display text-xl font-semibold leading-snug text-slate-100">{offering.title}</h3>
              <p className="text-pretty-pro leading-relaxed text-slate-400">{offering.summary}</p>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        id="products"
        title="Three products you can use today"
        kicker="I designed and built each of them, and each has its own site."
      >
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <ProductPanel product={skills} wide />
          {otherProducts.map((product) => (
            <ProductPanel key={product.id} product={product} />
          ))}
        </div>
      </SectionShell>

      <SectionShell id="open-source" layout="split" title={openSourceContent.title}>
        <div className="space-y-4 leading-relaxed text-slate-300">
          {openSourceContent.body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="text-pretty-pro max-w-2xl">
              {paragraph}
            </p>
          ))}
        </div>

        <ul className="mt-8 border-b border-slate-700">
          {openSourceTools.map((tool) => (
            <li key={tool.id} className="border-t border-slate-700">
              <Link
                href={`/tldr#tool-card-${tool.id}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 py-4"
              >
                <span className="font-semibold text-slate-100 decoration-brand underline-offset-4 group-hover:underline">
                  {tool.name}
                </span>
                <span className="text-right text-[0.9375rem] tabular-nums text-slate-300">
                  {formatStarCountFull(tool.stars)}
                  <span className="text-slate-500"> stars</span>
                </span>
                <span className="text-[0.9375rem] leading-relaxed text-slate-400">{tool.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
        {tldrToolStarsFetchedAt && (
          <p className="mt-3 text-sm text-slate-500">GitHub stars as of {formatDate(tldrToolStarsFetchedAt)}.</p>
        )}

        <Link href="/tldr" className="link-brand mt-6 inline-flex min-h-11 items-center">
          See all {tldrFlywheelTools.length} flywheel tools
        </Link>
      </SectionShell>

      <SectionShell
        id="projects"
        title="More projects and sites"
        kicker="Research code, Rust rewrites and experiments, some with a site of their own."
        aside={
          <Link href="/projects" className="link-brand inline-flex min-h-11 items-center">
            Browse every project
          </Link>
        }
      >
        <FeaturedSites sites={featuredSites.filter((site) => site.id !== skills.id)} />

        <SectionSubhead as="h3" className="mt-12 sm:mt-14">
          Research and tools on GitHub
        </SectionSubhead>
        <ul className="mt-5 grid gap-x-10 border-b border-slate-700 sm:grid-cols-2 sm:border-b-0 lg:grid-cols-3">
          {selectedProjects.map((project) => (
            <li key={project.name} className="border-t border-slate-700">
              <Link
                href={project.slug ? `/projects/${project.slug}` : project.href}
                {...(project.slug ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="group block h-full py-3 sm:py-4"
              >
                <span className="font-semibold text-slate-100 decoration-brand underline-offset-4 group-hover:underline">
                  {project.name}
                </span>
                <span className="text-pretty-pro mt-1 hidden text-[0.9375rem] leading-relaxed text-slate-400 sm:block">
                  {project.short}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        id="writing"
        layout="split"
        title="Essays and research notes"
        kicker="On markets, AI and the history of ideas."
        aside={
          <Link href="/writing" className="link-brand inline-flex min-h-11 items-center">
            All writing
          </Link>
        }
      >
        <ul className="border-b border-slate-700">
          {essays.map((essay) => (
            <li key={essay.href} className="border-t border-slate-700">
              <Link href={essay.href} className="group block py-5">
                <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="font-display text-xl font-semibold leading-snug text-slate-100 decoration-brand decoration-2 underline-offset-4 group-hover:underline">
                    {essay.title}
                  </span>
                  <time dateTime={essay.date} className="text-sm tabular-nums text-slate-500">
                    {formatDate(essay.date)}
                  </time>
                </span>
                <span className="text-pretty-pro mt-1.5 line-clamp-2 text-[0.9375rem] leading-relaxed text-slate-400 sm:line-clamp-none sm:block">
                  {essay.blurb}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        id="timeline"
        layout="split"
        title="A decade on the buy side, then software"
        kicker="Seven funds, a math degree, and since 2021 my own company."
        aside={
          <p className="flex flex-wrap gap-x-6">
            <Link href="/about" className="link-brand inline-flex min-h-11 items-center">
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
        }
      >
        <Timeline items={careerTimeline} />
      </SectionShell>
    </>
  );
}
