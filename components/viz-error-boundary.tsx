"use client";

import dynamic from "next/dynamic";
import { memo, type CSSProperties } from "react";
import ErrorBoundary from "@/components/error-boundary";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { AlertTriangle } from "lucide-react";

/*
  Heights the skeletons reserve, so the article doesn't grow by thousands of
  pixels as its figures load. Each is the figure's height in Chrome at 390, 768,
  1024 and 1440px wide; measure again after changing what a figure shows.
*/
const VIZ_HEIGHTS = {
  stack: { base: 2420, md: 1310, lg: 1100, xl: 1210 },
  "install-flow": { base: 1360, md: 790, lg: 610, xl: 630 },
  "working-folder": { base: 3850, md: 2470, lg: 2340, xl: 2430 },
  "tier-triage": { base: 3210, md: 1740, lg: 1300, xl: 1410 },
  "anti-pattern-cards": { base: 3890, md: 2310, lg: 1830, xl: 2000 },
  "deliverables-tree": { base: 5090, md: 3610, lg: 5240, xl: 5790 },
  "pricing-comparison": { base: 3140, md: 1590, lg: 1200, xl: 1410 },
} as const;

type VizId = keyof typeof VIZ_HEIGHTS;

const VIZ_HEIGHT_CLASS =
  "min-h-[var(--viz-h-base)] md:min-h-[var(--viz-h-md)] lg:min-h-[var(--viz-h-lg)] xl:min-h-[var(--viz-h-xl)]";

function getVizHeightStyle(vizId: VizId): CSSProperties {
  const heights = VIZ_HEIGHTS[vizId];
  return {
    "--viz-h-base": `${heights.base}px`,
    "--viz-h-md": `${heights.md}px`,
    "--viz-h-lg": `${heights.lg}px`,
    "--viz-h-xl": `${heights.xl}px`,
  } as CSSProperties;
}

/** Short: at the figure's own height the message would sit alone in screens of empty space. */
function VizFallback() {
  return (
    <div className="flex min-h-64 items-center justify-center rounded-xl border border-slate-800/60 bg-slate-900/40 px-6 py-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400/70" aria-hidden="true" />
        <p className="text-sm text-slate-500">
          Visualization failed to load.
        </p>
      </div>
    </div>
  );
}

/*
  The skeleton is deliberately not a live region. Seven simultaneous
  `role="status"` regions announced "Loading visualization" on every page
  load; the article now carries one shared status line instead.

  Reduced motion is handled in CSS (motion-reduce:), not with a JS hook: the
  server cannot know the preference, so a hook rendered "animate-spin" on the
  server and "" on the client, a hydration mismatch React never patches.
*/
function VizSkeleton({ vizId }: { vizId: VizId }) {
  return (
    <div
      data-viz-skeleton={vizId}
      style={getVizHeightStyle(vizId)}
      className={`flex ${VIZ_HEIGHT_CLASS} items-center justify-center rounded-xl border border-slate-800/40 bg-slate-900/20 px-6 py-8`}
    >
      <span className="sr-only">Loading visualization</span>
      <div
        aria-hidden="true"
        className="h-5 w-5 rounded-full border-2 border-slate-600 border-t-cyan-400 animate-spin motion-reduce:animate-none"
      />
    </div>
  );
}

/*
  Viewport gate: the visualization chunk is only requested (and the component
  only mounted) once the wrapper is within ~600px of the viewport. Until then
  the skeleton reserves the figure's height. The wrapper is memoized so the
  article's own re-renders do not reconcile seven visualization trees.
*/
const VIZ_MOUNT_ROOT_MARGIN = "600px 0px 600px 0px";

function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  vizId: VizId,
) {
  const fallback = <VizFallback />;

  function Wrapped(props: P) {
    const { ref, hasEverIntersected } = useIntersectionObserver<HTMLDivElement>({
      threshold: 0,
      rootMargin: VIZ_MOUNT_ROOT_MARGIN,
      triggerOnce: true,
    });

    return (
      <div ref={ref} data-viz={vizId} data-viz-mounted={hasEverIntersected ? "true" : "false"}>
        {hasEverIntersected ? (
          <ErrorBoundary fallback={fallback}>
            <Component {...props} />
          </ErrorBoundary>
        ) : (
          <VizSkeleton vizId={vizId} />
        )}
      </div>
    );
  }
  Wrapped.displayName = `Safe(${Component.displayName || Component.name || "Component"})`;
  return memo(Wrapped);
}

export const TierTriageViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.TierTriageViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="tier-triage" /> },
  ),
  "tier-triage",
);

export const DeliverablesTreeViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.DeliverablesTreeViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="deliverables-tree" /> },
  ),
  "deliverables-tree",
);

export const AntiPatternCardsViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.AntiPatternCardsViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="anti-pattern-cards" /> },
  ),
  "anti-pattern-cards",
);

export const PricingComparisonViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.PricingComparisonViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="pricing-comparison" /> },
  ),
  "pricing-comparison",
);

export const InstallFlowViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.InstallFlowViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="install-flow" /> },
  ),
  "install-flow",
);

export const WorkingFolderViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.WorkingFolderViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="working-folder" /> },
  ),
  "working-folder",
);

export const StackViz = withErrorBoundary(
  dynamic(
    () =>
      import("./wills-estate-visualizations").then((m) => ({
        default: m.StackViz,
      })),
    { ssr: false, loading: () => <VizSkeleton vizId="stack" /> },
  ),
  "stack",
);
