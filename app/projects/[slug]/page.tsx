import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import CopyButton from "@/components/copy-button";
import { JsonLd } from "@/components/json-ld";
import NotableStargazers from "@/components/notable-stargazers";
import ProjectCard, { starsFromBadge } from "@/components/project-card";
import SectionShell, { SectionSubhead } from "@/components/section-shell";
import { getProjectBySlug, getProjectSlugs, type Project } from "@/lib/content";
import stargazerIntelligenceJson from "@/lib/data/stargazer-intelligence.json";
import type { StargazerIntelligence } from "@/lib/stargazer-types";
import { formatDate } from "@/lib/utils";

const stargazerIntelligence = stargazerIntelligenceJson as unknown as Partial<StargazerIntelligence>;

/** Per-repo stargazer data, or null when the CI data has nothing to show for it. */
function getRepoStargazerInfo(repoKey: string | undefined) {
  if (!repoKey) return null;
  const repo = stargazerIntelligence.byRepo?.[repoKey];
  if (!repo || !Array.isArray(repo.topStargazers) || repo.topStargazers.length === 0) return null;
  const lastUpdated =
    typeof stargazerIntelligence.lastUpdated === "string" ? stargazerIntelligence.lastUpdated : "";
  return { lastUpdated };
}

// Map project slugs to GitHub repo names used in stargazer-intelligence.json
const SLUG_TO_REPO: Record<string, string> = {
  "mcp-agent-mail": "mcp_agent_mail",
  "beads-viewer": "beads_viewer",
  "named-tmux-manager": "ntm",
  "simultaneous-launch-button": "simultaneous_launch_button",
  "cass-memory-system": "cass_memory_system",
  "cass": "coding_agent_session_search",
  "ultimate-bug-scanner": "ultimate_bug_scanner",
  "meta-skill": "meta_skill",
  "frankentui": "frankentui",
  "beads-rust": "beads_rust",
  "agentic-coding-flywheel-setup": "agentic_coding_flywheel_setup",
  "destructive-command-guard": "destructive_command_guard",
};

const KIND_LABEL: Record<Project["kind"], string> = {
  product: "Product",
  oss: "Open source",
  research: "Research",
  "rust-port": "Rust port",
};

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return {
    title: `${project.name} | Jeffrey Emanuel`,
    description: project.description,
    alternates: {
      canonical: `/projects/${slug}`,
    },
  };
}

/** Instructions from lib/content.ts: fenced parts become copyable blocks, anything around them a paragraph. */
function Instructions({ source }: { source: string }) {
  return source.split(/```\w*\n([\s\S]*?)```/).map((part, index) => {
    const text = part.trim();
    if (!text) return null;
    // split() puts what the pattern captured, the code, at the odd positions.
    if (index % 2 === 1) return <CodeBlock key={index} code={text} />;
    return (
      <p key={index} className="text-pretty-pro mt-4 leading-relaxed text-slate-300">
        {text}
      </p>
    );
  });
}

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="relative mt-4 rounded-lg border border-slate-700 bg-slate-900">
      <pre className="whitespace-pre-wrap p-4 pr-16 font-mono text-sm leading-relaxed text-slate-200 [overflow-wrap:anywhere] sm:p-5 sm:pr-16">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} className="absolute right-1.5 top-1.5 bg-slate-900" />
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const stars = starsFromBadge(project.badge);
  const details = project.details;
  const stargazerRepoKey = SLUG_TO_REPO[slug];
  const stargazerInfo = getRepoStargazerInfo(stargazerRepoKey);

  const relatedProjects = details?.relatedProjects
    ?.map((relSlug) => getProjectBySlug(relSlug))
    .filter((p): p is Project => p !== undefined) ?? [];

  // Schema.org structured data
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.description,
    url: project.href,
    applicationCategory: "DeveloperApplication",
    author: {
      "@type": "Person",
      name: "Jeffrey Emanuel",
      url: "https://jeffreyemanuel.com",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <JsonLd data={schemaData} />
      <SectionShell
        id="project-detail"
        eyebrow={KIND_LABEL[project.kind]}
        title={project.name}
        kicker={project.short}
        headingLevel={1}
        aside={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={project.href} target="_blank" rel="noopener" className="btn-secondary">
              View on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {project.badge && (
              <span className="text-slate-300">
                {stars ?? project.badge}
                {stars && <span className="text-slate-500"> stars</span>}
              </span>
            )}
            <Link href="/projects" className="link-brand inline-flex min-h-11 items-center">
              Back to Projects
            </Link>
          </div>
        }
      >
        <div className="lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
          <div className="space-y-12">
            <p className="text-pretty-pro max-w-2xl text-lg leading-relaxed text-slate-300">{project.description}</p>

            {/* Only rendered when the CI data actually has entries for this repo */}
            {stargazerInfo && (
              <div>
                <SectionSubhead>Notable stargazers</SectionSubhead>
                {stargazerInfo.lastUpdated && (
                  <p className="mb-4 mt-1 text-sm text-slate-500">
                    As of <time dateTime={stargazerInfo.lastUpdated}>{formatDate(stargazerInfo.lastUpdated)}</time>
                  </p>
                )}
                <NotableStargazers variant="project" repoSlug={stargazerRepoKey} />
              </div>
            )}

            {details?.features && details.features.length > 0 && (
              <div>
                <SectionSubhead>Features</SectionSubhead>
                <ul className="mt-4 border-b border-slate-700">
                  {details.features.map((feature) => (
                    <li key={feature} className="border-t border-slate-700 py-3 leading-relaxed text-slate-300">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {details?.installation && (
              <div>
                <SectionSubhead>Installation</SectionSubhead>
                <Instructions source={details.installation} />
              </div>
            )}

            {details?.usage && (
              <div>
                <SectionSubhead>Usage</SectionSubhead>
                <Instructions source={details.usage} />
              </div>
            )}
          </div>

          <div className="mt-12 space-y-10 lg:sticky lg:top-24 lg:mt-1.5 lg:self-start">
            <div>
              <SectionSubhead className="text-xl">Tags</SectionSubhead>
              <p className="mt-2 leading-relaxed text-slate-400">{project.tags.join(", ")}</p>
            </div>

            {relatedProjects.length > 0 && (
              <div>
                <SectionSubhead className="mb-4 text-xl">Related Projects</SectionSubhead>
                <ul className="border-b border-slate-700">
                  {relatedProjects.map((related) => (
                    <li key={related.slug}>
                      <ProjectCard project={related} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-slate-100">View on GitHub</h3>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-slate-400">
                Explore the source code, documentation, and contribute to the project.
              </p>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-brand mt-1 inline-flex min-h-11 items-center"
              >
                View Repository
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </SectionShell>
    </>
  );
}
