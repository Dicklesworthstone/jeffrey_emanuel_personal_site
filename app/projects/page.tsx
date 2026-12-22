"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import DemoShowcase from "@/components/demo-showcase";
import FlywheelVisualization from "@/components/flywheel-visualization";
import GitHubHeartbeat from "@/components/github-heartbeat";
import ProjectCard from "@/components/project-card";
import SectionShell, { SectionSubhead } from "@/components/section-shell";
import {
  featuredSites,
  flywheelDescription,
  getProjectPicture,
  products,
  projects,
  projectSites,
  type Project,
} from "@/lib/content";
import { cn } from "@/lib/utils";

const FILTERS: { id: string; label: string; matches: (project: Project) => boolean }[] = [
  { id: "all", label: "All work", matches: () => true },
  { id: "product", label: "Products", matches: (p) => p.kind === "product" },
  { id: "research", label: "Research", matches: (p) => p.kind === "research" },
  { id: "oss", label: "Open source", matches: (p) => p.kind === "oss" },
  { id: "rust-port", label: "Rust ports", matches: (p) => p.kind === "rust-port" },
  { id: "flywheel", label: "Flywheel", matches: (p) => p.tags.includes("Flywheel") },
  { id: "frankensuite", label: "FrankenSuite", matches: (p) => p.tags.includes("FrankenSuite") },
];

const tagCounts = new Map<string, number>();
for (const project of projects) {
  for (const tag of project.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
}

/** Tags on at least two projects, most used first. */
const sharedTags = [...tagCounts].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]);

/** From tablet width up the rest wait behind a button; phones scroll the whole row sideways. */
const TAGS_SHOWN = 14;

/** Bleeds to the screen edge while it scrolls, so a cut-off item says "scroll me". */
const SCROLL_ROW =
  "no-scrollbar -mx-4 flex overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0";

function ProductRow() {
  return (
    <ul className="mt-5 grid gap-3 sm:gap-4 lg:grid-cols-3">
      {products.map((product) => (
        <li
          key={product.id}
          className="dark flex flex-col rounded-2xl p-6 text-white"
          style={{ background: product.look.panel, "--site-focus-ring": "#ffffff" } as CSSProperties}
        >
          <h3 className="text-lg font-bold">{product.name}</h3>
          <p className="text-[0.9375rem] text-white/85">{product.audience}</p>
          <p className="text-balance-pro mt-4 font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.025em]">
            {product.headline}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-auto lg:pt-7">
            <a
              href={product.href}
              target="_blank"
              rel="noopener"
              data-cta={`projects-product-${product.id}`}
              className="btn-solid"
              style={{ background: product.look.button, color: product.look.buttonText }}
            >
              {product.cta}
              <span className="sr-only"> at {product.domain} (opens in a new tab)</span>
            </a>
            <span className="font-semibold">{product.price}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Projects with a picture first, in the homepage wall's order; the rest as written in lib/content.ts. */
const wallPosition = (project: Project) => {
  const position = featuredSites.findIndex((site) => site.id === projectSites[project.name]);
  return position === -1 ? featuredSites.length : position;
};
const INDEX = projects
  .map((project) => ({ project, picture: getProjectPicture(project) }))
  .sort((a, b) => wallPosition(a.project) - wallPosition(b.project));

export default function ProjectsPage() {
  const [filterId, setFilterId] = useState("all");
  const [selectedTags, setSelectedTags] = useState<ReadonlySet<string>>(new Set());
  const [showAllTags, setShowAllTags] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((previous) => {
      const next = new Set(previous);
      if (!next.delete(tag)) next.add(tag);
      return next;
    });
  };

  const clearFilters = () => {
    setFilterId("all");
    setSelectedTags(new Set());
  };

  // A project has to match the category and any one of the selected tags.
  const visibleProjects = useMemo(() => {
    const filter = FILTERS.find(({ id }) => id === filterId) ?? FILTERS[0];
    return INDEX.filter(
      ({ project }) =>
        filter.matches(project) && (selectedTags.size === 0 || project.tags.some((tag) => selectedTags.has(tag)))
    );
  }, [filterId, selectedTags]);

  const isFiltering = filterId !== "all" || selectedTags.size > 0;

  return (
    <>
      <SectionShell
        id="projects"
        eyebrow={`${projects.length} projects`}
        title="A catalog of experiments and products"
        kicker="Explore the ecosystem of tools, protocols, and research papers I've built. Filter by category or browse the full grid."
        headingLevel={1}
      >
        <SectionSubhead>Three products you can use today</SectionSubhead>
        <ProductRow />

        <SectionSubhead className="mt-14 md:mt-16">Every project</SectionSubhead>
        <div
          role="group"
          aria-label="Filter projects by category"
          className={cn(SCROLL_ROW, "mt-3 gap-x-6 border-b border-slate-700")}
        >
          {FILTERS.map(({ id, label, matches }) => {
            const isActive = id === filterId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilterId(id)}
                aria-pressed={isActive}
                className={cn(
                  // The side padding is for the focus ring, which has to sit inside the scroller.
                  "relative -mx-2 min-h-12 shrink-0 px-2 outline-offset-[-2px]! transition-colors",
                  isActive
                    ? "font-semibold text-white after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-brand"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {label}{" "}
                <span className="text-sm font-normal text-slate-500">
                  {projects.filter(matches).length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-3 text-[0.9375rem] text-slate-400 sm:gap-x-4">
          <p className="mr-auto">Filter by tag</p>
          {/* Stays mounted so every filter change is announced. */}
          <p role="status" aria-live="polite">
            {isFiltering && (
              <>
                Showing <span className="font-semibold text-white">{visibleProjects.length}</span>{" "}
                {visibleProjects.length === 1 ? "project" : "projects"}
              </>
            )}
          </p>
          {isFiltering && (
            <button type="button" onClick={clearFilters} className="link-brand min-h-11">
              Clear<span className="max-[359px]:sr-only"> filters</span>
            </button>
          )}
        </div>
        <div
          role="group"
          aria-label="Filter projects by tags"
          className={cn(SCROLL_ROW, "gap-2 py-1 sm:flex-wrap sm:overflow-visible")}
        >
          {sharedTags.map(([tag, count], index) => {
            const isSelected = selectedTags.has(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={isSelected}
                className={cn(
                  "min-h-11 shrink-0 rounded-md border px-3 text-sm transition-colors lg:min-h-9 lg:px-2.5",
                  isSelected
                    ? "border-brand font-semibold text-brand"
                    : "border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white",
                  index >= TAGS_SHOWN && !showAllTags && !isSelected && "sm:hidden"
                )}
              >
                {tag} <span className="font-normal text-slate-500">{count}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAllTags((shown) => !shown)}
            aria-expanded={showAllTags}
            className="link-brand hidden min-h-11 px-1 text-sm sm:block lg:min-h-9"
          >
            {showAllTags ? "Fewer tags" : `All ${sharedTags.length} tags`}
          </button>
        </div>

        <ul
          id="projects-grid"
          className="mt-5 grid gap-x-10 border-b border-slate-700 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleProjects.map(({ project, picture }) => (
            <li key={project.name}>
              <ProjectCard project={project} picture={picture} />
            </li>
          ))}
        </ul>

        <p className="mt-6 text-slate-400">
          Looking for more? Check out my{" "}
          <a
            href="https://github.com/Dicklesworthstone"
            target="_blank"
            rel="noopener noreferrer"
            className="link-brand"
          >
            GitHub profile
          </a>{" "}
          for the full archive of 200+ repos.
        </p>
      </SectionShell>

      {(filterId === "all" || filterId === "flywheel") && (
        <SectionShell
          id="flywheel"
          title={flywheelDescription.title}
          kicker={flywheelDescription.subtitle}
          aside={
            <Link href="/tldr" className="link-brand inline-flex min-h-11 items-center">
              Read what each tool does
            </Link>
          }
        >
          <FlywheelVisualization />
        </SectionShell>
      )}

      <SectionShell
        id="demos"
        layout="split"
        title="Live demos you can explore"
        kicker="Interactive projects running in your browser right now."
      >
        <DemoShowcase />
      </SectionShell>

      <SectionShell
        id="activity"
        layout="split"
        title="GitHub Heartbeat"
        kicker="Recent public events from my GitHub account, refreshed every few minutes."
      >
        <GitHubHeartbeat />
      </SectionShell>
    </>
  );
}
