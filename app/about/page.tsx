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
                as a long/short equity analyst and principal investor. The mandate was
                almost always the same: work across sectors, understand complex
                systems deeply enough to see around corners, and express that view in
                risk-adjusted positions.
              </p>
              <p>
                Starting around 2010 I got pulled into deep learning, back when
                handwritten digit datasets and Restricted Boltzmann Machines were
                still a big deal. That background ended up being unusually helpful:
                you can&apos;t really evaluate the claims around AI infrastructure without
                understanding, at least qualitatively, how the models actually work.
              </p>
              <p>
                In late 2025, I started building what became the{" "}
                <Link href="/tldr">Agentic Coding Tooling Flywheel</Link>
                : fourteen interconnected tools that transform how AI coding agents collaborate.
                Agent Mail is critical to my workflow - it lets multiple Claude Code instances
                coordinate without stepping on each other. Beads Viewer uses PageRank to surface
                which tasks unblock the most other work. CASS gives me near-instant search
                across all my past agent sessions. The ecosystem includes safety tools like
                Destructive Command Guard and the two-person rule CLI, plus Repo Updater for
                keeping everything in sync. Each tool amplifies the others.
              </p>
              <p>
                My GitHub commit volume has grown month over month since October 2025 because the flywheel keeps
                spinning faster. I make sure to make forward progress on every active
                project each day, even when I&apos;m too busy to spend real mental bandwidth
                on all of them. I&apos;ve developed prompts that keep the agents always
                moving things forward.
              </p>
              <p>
                I also founded Lumera Network (formerly Pastel Network), a Cosmos-based L1
                for storage and AI verification. These days I mostly focus on AI automation
                consulting for PE funds and hedge funds, plus building my own hedge fund
                research tool powered by agents.
              </p>
              <p>
                The through line is simple: take complicated systems, understand them
                at a mechanistic level, and then build things that make that
                understanding actionable for other people.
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
