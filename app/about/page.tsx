import Image from "next/image";
import Link from "next/link";
import SectionShell from "@/components/section-shell";
import Timeline from "@/components/timeline";
import TwoWorlds from "@/components/two-worlds";
import { careerTimeline, siteConfig } from "@/lib/content";
import headshot from "@/public/jeff_emanuel_headshot.webp";

export default function AboutPage() {
  return (
    <>
      <SectionShell
        id="about"
        title="From hedge funds to AI agent infrastructure"
        kicker="A decade underwriting businesses, now building the tools that let AI coding agents work together at scale."
        headingLevel={1}
      >
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_28rem]">
          <figure className="lg:order-2 lg:sticky lg:top-28 lg:self-start">
            <Image
              src={headshot}
              alt={`Portrait of ${siteConfig.name}`}
              preload
              sizes="(min-width: 1024px) 448px, (min-width: 640px) 384px, 100vw"
              className="aspect-[5/4] w-full rounded-3xl object-cover object-[50%_18%] sm:aspect-[4/5] sm:max-w-96 lg:max-w-none"
            />
          </figure>

          <div>
            <div className="prose">
              <p>
                I studied mathematics at Reed College and then spent roughly a decade
                as a long/short equity analyst and principal investor, learning complex
                systems across sectors well enough to take risk-adjusted positions in them.
              </p>
              <p>
                Around 2010 I got pulled into deep learning, back when Restricted
                Boltzmann Machines were still a big deal. It turned out to be unusually
                helpful: you can&apos;t really evaluate claims about AI infrastructure
                without understanding how the models work.
              </p>
              <p>
                In late 2025, I started building what became the{" "}
                <Link href="/tldr">Agentic Coding Tooling Flywheel</Link>: fourteen tools that let
                AI coding agents work together, remember what they learned and stay out of trouble.
                My GitHub activity nearly tripled between January and November 2026 because each
                tool amplifies the others.
              </p>
              <p>
                I also founded Lumera Network (formerly Pastel Network), a Cosmos-based L1
                for storage and AI verification. These days I mostly focus on AI automation
                consulting for PE funds and hedge funds, plus building{" "}
                <Link href="/#products">my own products</Link>, including{" "}
                <a
                  href="https://accretive.finance/landing"
                  target="_blank"
                  rel="noopener"
                  data-cta="about-accretive"
                >
                  Accretive
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                , a company research tool for hedge funds.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/consulting" data-cta="about-consulting" className="btn-primary">
                Work with me
              </Link>
              <Link href="/tldr" data-cta="about-flywheel" className="btn-secondary">
                Explore the Flywheel
              </Link>
            </div>
          </div>
        </div>
      </SectionShell>

      <TwoWorlds />

      <SectionShell
        id="career"
        layout="split"
        title="Career and background"
        kicker="A mix of hedge funds, independent research, and protocol building."
      >
        <Timeline items={careerTimeline} />
      </SectionShell>
    </>
  );
}
