"use client";

import { memo } from "react";
import {
  Archive,
  ArrowUpRight,
  Box,
  Brain,
  Bug,
  Check,
  Cog,
  FileCode,
  GitBranch,
  GitPullRequest,
  Image,
  LayoutGrid,
  Mail,
  RefreshCw,
  Rocket,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatStarCountFull } from "@/lib/format-stars";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
import type { TldrFlywheelTool } from "@/lib/content";

// =============================================================================
// TYPES
// =============================================================================

interface TldrToolCardProps {
  tool: TldrFlywheelTool;
  allTools: TldrFlywheelTool[];
  /** Called on mobile when user taps to see full details in a bottom sheet */
  onMobileTap?: (tool: TldrFlywheelTool) => void;
  /** Whether this card is keyboard-focused via vim navigation */
  isFocused?: boolean;
  /** Whether compare mode is active */
  isCompareMode?: boolean;
  /** Whether this card is selected for comparison */
  isSelectedForCompare?: boolean;
  /** Toggle this card's compare selection */
  onToggleCompare?: (tool: TldrFlywheelTool) => void;
}

// =============================================================================
// ICON MAP
// =============================================================================

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutGrid,
  Rocket,
  Mail,
  GitBranch,
  Bug,
  Brain,
  Search,
  ShieldAlert,
  ShieldCheck,
  GitPullRequest,
  Archive,
  FileCode,
  RefreshCw,
  Cog,
  Image,
  Box,
};

function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = iconMap[name] || Box;
  return <IconComponent className={className} aria-hidden="true" />;
}

// =============================================================================
// SHARED PIECES (card body on md+, bottom sheet on phones)
// =============================================================================

/** "2,163 stars" in tabular figures. */
export function ToolStars({ stars, className }: { stars: number; className?: string }) {
  const count = formatStarCountFull(stars);
  return (
    <span
      className={cn("whitespace-nowrap text-[0.9375rem] tabular-nums text-slate-300", className)}
      aria-label={`${count} GitHub stars`}
    >
      <span>{count}</span>
      <span className="text-slate-500"> stars</span>
    </span>
  );
}

/** Everything about a tool beyond its one-paragraph summary. */
export function ToolDetails({
  tool,
  allTools,
  headingAs: Heading,
  className,
}: {
  tool: TldrFlywheelTool;
  allTools: TldrFlywheelTool[];
  headingAs: "h3" | "h4";
  className?: string;
}) {
  const headingClass = "text-[0.9375rem] font-semibold text-slate-200";
  const synergies = tool.synergies.flatMap((synergy) => {
    const linked = allTools.find((t) => t.id === synergy.toolId);
    return linked ? [{ ...synergy, shortName: linked.shortName }] : [];
  });

  return (
    <div className={cn("grid gap-5 text-[0.9375rem] leading-relaxed text-slate-400", className)}>
      <div className="space-y-5">
        <div>
          <Heading className={headingClass}>Why It&apos;s Useful</Heading>
          <p className="text-pretty-pro mt-1">{tool.whyItsUseful}</p>
        </div>

        <div>
          <Heading className={headingClass}>Key Features</Heading>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-slate-600">
            {tool.keyFeatures.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-5">
        {synergies.length > 0 && (
          <div>
            <Heading className={headingClass}>Synergies</Heading>
            <ul className="mt-1 space-y-0.5">
              {synergies.map((synergy) => (
                <li key={synergy.toolId} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-2">
                  <span className="font-medium text-slate-300">{synergy.shortName}</span>
                  <span>{synergy.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <Heading className={headingClass}>Tech Stack</Heading>
          {/* The commas are generated so each item stays a clean list entry. */}
          <ul className="mt-1 flex flex-wrap gap-x-1.5">
            {tool.techStack.map((tech) => (
              <li key={tech} className="after:content-[','] last:after:content-none">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const TldrToolCard = memo(function TldrToolCard({
  tool,
  allTools,
  onMobileTap,
  isFocused,
  isCompareMode,
  isSelectedForCompare,
  onToggleCompare,
}: TldrToolCardProps) {
  const { lightTap } = useHapticFeedback();

  return (
    <article
      data-testid="tool-card"
      className={cn(
        "card-flat relative border-slate-700 p-5 sm:p-6 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-12 lg:p-8",
        (isFocused || isSelectedForCompare) && "border-brand ring-1 ring-brand hover:border-brand"
      )}
    >
      {/* Compare mode turns the whole card into one toggle. */}
      {isCompareMode && (
        <button
          type="button"
          onClick={() => onToggleCompare?.(tool)}
          aria-pressed={Boolean(isSelectedForCompare)}
          className="absolute inset-0 z-20 cursor-pointer rounded-2xl"
          aria-label={isSelectedForCompare ? `Remove ${tool.shortName} from comparison` : `Add ${tool.shortName} to comparison`}
        >
          <span
            className={cn(
              "absolute right-5 top-5 flex h-6 w-6 items-center justify-center rounded-md border",
              isSelectedForCompare
                ? "border-brand bg-brand text-on-brand"
                : "border-slate-500 bg-slate-950"
            )}
          >
            {isSelectedForCompare && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
          </span>
        </button>
      )}

      <div>
        <div className={cn("flex items-baseline justify-between gap-4", isCompareMode && "pr-10 lg:pr-0")}>
          <h3 className="flex items-center gap-2.5 font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100">
            <DynamicIcon name={tool.icon} className="h-5 w-5 shrink-0 text-slate-500" />
            {tool.shortName}
          </h3>
          {tool.stars ? <ToolStars stars={tool.stars} /> : null}
        </div>
        <p className="mt-1 text-[0.9375rem] text-slate-500">
          <span>{tool.name}</span>
          {tool.category === "core" && (
            <>
              <span aria-hidden="true"> · </span>
              <span>Core</span>
            </>
          )}
        </p>

        <p className="text-pretty-pro mt-4 leading-relaxed text-slate-300">{tool.whatItDoes}</p>

        <div className="mt-4 flex items-center justify-between gap-4">
          {onMobileTap && (
            <button
              type="button"
              onClick={() => {
                lightTap();
                onMobileTap(tool);
              }}
              className="btn-secondary btn-compact md:hidden"
              aria-label={`Show details for ${tool.shortName}`}
            >
              Show Details
            </button>
          )}
          <a
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => lightTap()}
            className="link-brand inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-medium"
            aria-label={`View ${tool.name} on GitHub (opens in a new tab)`}
          >
            GitHub
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Hidden on phones when the bottom sheet is available, always visible on md+ */}
      <div className={cn("mt-4 lg:mt-0", onMobileTap && "hidden md:block")}>
        <ToolDetails tool={tool} allTools={allTools} headingAs="h4" className="md:grid-cols-2 md:gap-x-10" />
      </div>
    </article>
  );
});

export default TldrToolCard;
