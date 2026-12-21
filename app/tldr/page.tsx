"use client";

import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { Copy, Check } from "lucide-react";
import ErrorBoundary from "@/components/error-boundary";
import { TldrHero } from "@/components/tldr-hero";
import { TldrToolGrid } from "@/components/tldr-tool-grid";
import { TldrSynergyDiagram } from "@/components/tldr-synergy-diagram";
import { TldrSectionNav } from "@/components/tldr-section-nav";
import SectionShell from "@/components/section-shell";
import { tldrFlywheelTools, tldrPageData } from "@/lib/content";

const GUTTER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

// =============================================================================
// FLYWHEEL EXPLANATION SECTION
// =============================================================================

function FlywheelExplanation() {
  const { flywheelExplanation } = tldrPageData;

  return (
    <SectionShell
      id="why-a-flywheel"
      title={flywheelExplanation.title}
      layout="split"
      aside={
        <div className="text-pretty-pro space-y-4 leading-relaxed text-slate-300">
          {flywheelExplanation.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 50)}>{paragraph}</p>
          ))}
        </div>
      }
    >
      <TldrSynergyDiagram tools={tldrFlywheelTools} />
    </SectionShell>
  );
}

// =============================================================================
// FOOTER CTA WITH COPY BUTTON
// =============================================================================

const INSTALL_COMMAND = `curl -fsSL https://raw.githubusercontent.com/Dicklesworthstone/agentic_coding_flywheel_setup/main/install.sh | bash -s -- --yes --mode vibe`;

type CopyState = "idle" | "copied" | "manual";

function FooterCTA({ id }: { id?: string }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopyState("copied");
      copyTimeoutRef.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      // Clipboard API unavailable (insecure context, denied permission, old
      // browser): select the command so a keyboard copy works, and say so.
      const selection = window.getSelection();
      if (codeRef.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setCopyState("manual");
      copyTimeoutRef.current = setTimeout(() => setCopyState("idle"), 6000);
    }
  }, []);

  return (
    <SectionShell
      id={id}
      title="Get Started"
      kicker="The fastest way to set up the entire flywheel ecosystem is with ACFS. One command, 30 minutes, and you're ready to go."
      layout="split"
      className="scroll-mt-28"
    >
      {/* The copy button lives outside the horizontal scroll container so it
          stays on screen on phones even though the command is ~150 chars. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch rounded-xl border border-slate-600 bg-slate-900">
        {/* Focusable so keyboard and switch users can scroll the command
            horizontally; a scroll container with no focusable content is
            unreachable without a pointer (axe: scrollable-region-focusable). */}
        <div
          className="scrollbar-thin min-w-0 overflow-x-auto rounded-l-xl px-4 py-5 sm:px-5"
          tabIndex={0}
          role="region"
          aria-label="Install command"
        >
          <code ref={codeRef} className="whitespace-nowrap font-mono text-[0.9375rem] text-slate-200">
            {INSTALL_COMMAND}
          </code>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex w-14 shrink-0 items-center justify-center rounded-r-xl border-l border-slate-600 text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100"
          aria-label={copyState === "copied" ? "Copied install command" : "Copy install command"}
        >
          {copyState === "copied" ? (
            <Check className="h-5 w-5 text-brand" aria-hidden="true" />
          ) : (
            <Copy className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
      <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 min-h-6 text-[0.9375rem] text-slate-300">
        {copyState === "copied" && "Copied to clipboard"}
        {copyState === "manual" &&
          "Couldn't access the clipboard. The command is selected; press Ctrl+C (⌘C on Mac) to copy it."}
      </p>
      <p className="mt-2 text-slate-400">
        Or visit{" "}
        <a href="https://agent-flywheel.com" target="_blank" rel="noopener noreferrer" className="link-brand">
          agent-flywheel.com
        </a>{" "}
        for the step-by-step wizard.
      </p>
    </SectionShell>
  );
}

// =============================================================================
// MAIN PAGE COMPONENT
// =============================================================================

export default function TldrPage() {
  const sectionNavItems = useMemo(() => {
    const core = tldrFlywheelTools.filter((t) => t.category === "core");
    const supporting = tldrFlywheelTools.filter((t) => t.category === "supporting");
    return [
      { id: "core-tools", label: "Core Tools", shortLabel: "Core", count: core.length },
      { id: "supporting-tools", label: "Supporting Tools", shortLabel: "Support", count: supporting.length },
      { id: "get-started", label: "Get Started", shortLabel: "Setup", count: 0 },
    ].filter((s) => s.count > 0 || s.id === "get-started");
  }, []);

  return (
    <ErrorBoundary>
      {/* ClientShell already renders the page's single <main id="main-content"> */}
      {/* clip, not hidden: hidden would make this the scrollport and unpin the sticky section nav */}
      <div className="min-h-screen overflow-x-clip">
        <TldrHero id="tldr-hero" />

        {/* Flywheel Explanation with Diagram */}
        <ErrorBoundary
          fallback={
            <div className={`${GUTTER} py-14 md:py-20`}>
              <p className="text-slate-400">Unable to load the flywheel diagram. Please refresh the page.</p>
            </div>
          }
        >
          <FlywheelExplanation />
        </ErrorBoundary>

        {/* Sticky Section Navigation */}
        <TldrSectionNav sections={sectionNavItems} triggerElementId="tldr-hero" />

        {/* Tools Grid */}
        <div className={`${GUTTER} pb-14 pt-10 md:pb-20`}>
          <ErrorBoundary
            fallback={<p className="py-16 text-slate-400">Unable to load tools. Please refresh the page.</p>}
          >
            <TldrToolGrid tools={tldrFlywheelTools} />
          </ErrorBoundary>
        </div>

        <FooterCTA id="get-started" />
      </div>
    </ErrorBoundary>
  );
}
