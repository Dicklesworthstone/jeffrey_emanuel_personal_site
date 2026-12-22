"use client";

import { useState, useMemo, useRef, useEffect, useCallback, memo } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitCompare, Search, X } from "lucide-react";
import Fuse from "fuse.js";
import { cn } from "@/lib/utils";
import { formatStarCountFull } from "@/lib/format-stars";
import BottomSheet from "@/components/bottom-sheet";
import { TldrToolCard, ToolDetails, ToolStars } from "@/components/tldr-tool-card";
import type { TldrFlywheelTool } from "@/lib/content";

// =============================================================================
// TYPES
// =============================================================================

interface TldrToolGridProps {
  tools: TldrFlywheelTool[];
  className?: string;
}

// =============================================================================
// SEARCH BAR COMPONENT
// =============================================================================

const ToolSearchBar = memo(function ToolSearchBar({
  query,
  onQueryChange,
  inputRef,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-md">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search tools..."
        aria-label="Search flywheel tools"
        className="min-h-12 w-full rounded-lg border border-slate-600 bg-slate-900 py-2 pl-11 pr-14 text-base text-slate-100 transition-colors placeholder:text-slate-500 hover:border-slate-500"
      />
      {query ? (
        <button
          type="button"
          onClick={() => onQueryChange("")}
          className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:text-slate-100"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-700 px-2 py-0.5 text-xs text-slate-400 sm:inline-block">
          /
        </kbd>
      )}
    </div>
  );
});

// =============================================================================
// EMPTY STATE COMPONENT
// =============================================================================

const EmptySearchState = memo(function EmptySearchState({
  query,
  onClear,
}: {
  query: string;
  onClear: () => void;
}) {
  return (
    <div className="mt-10 border-t border-slate-700 py-10">
      <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100">
        No tools match &quot;{query}&quot;
      </h3>
      <p className="mt-2 text-slate-400">
        Try searching for &quot;session&quot;, &quot;memory&quot;, or
        &quot;search&quot;
      </p>
      <button type="button" onClick={onClear} className="btn-secondary mt-6">
        Clear search
      </button>
    </div>
  );
});

// =============================================================================
// TOOL SECTION (header + card grid)
// =============================================================================

function ToolSection({
  id,
  title,
  description,
  count,
  children,
}: {
  id: string;
  title: string;
  description: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    // Clears the 64px site header plus the 49px sticky section nav.
    <section id={id} className="scroll-mt-36 pt-14 md:pt-20">
      <h2
        className="text-balance-pro font-display font-extrabold leading-[1.02] tracking-[-0.035em] text-slate-100"
        style={{ fontSize: "clamp(2rem, 4.4vw, 3.5rem)" }}
      >
        {title} <span className="text-slate-500">({count})</span>
      </h2>
      <p className="text-pretty-pro mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">{description}</p>
      {/* One tool per row: each card holds a few paragraphs, so it lays its own
          columns out instead of being squeezed into a third of the page. */}
      <div className="mt-10 grid gap-4">{children}</div>
    </section>
  );
}

/** Row label in the comparison table. */
function RowHeader({ children }: { children: React.ReactNode }) {
  return (
    <th scope="row" className="w-28 py-4 pr-4 text-sm font-semibold text-slate-200">
      {children}
    </th>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function TldrToolGrid({ tools, className }: TldrToolGridProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion ?? false;
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  // Keyboard navigation state
  const [focusedToolId, setFocusedToolId] = useState<string | null>(null);

  // Mobile bottom sheet state
  const [selectedTool, setSelectedTool] = useState<TldrFlywheelTool | null>(null);
  const handleMobileTap = useCallback((tool: TldrFlywheelTool) => {
    setSelectedTool(tool);
  }, []);
  const handleCloseSheet = useCallback(() => {
    setSelectedTool(null);
  }, []);

  // Compare mode state
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);

  const toggleCompareSelection = useCallback((tool: TldrFlywheelTool) => {
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(tool.id)) {
        next.delete(tool.id);
      } else if (next.size < 3) {
        next.add(tool.id);
      }
      return next;
    });
  }, []);

  const compareTools = useMemo(
    () => tools.filter((t) => compareIds.has(t.id)),
    [tools, compareIds]
  );

  const exitCompareMode = useCallback(() => {
    setCompareMode(false);
    setCompareIds(new Set());
    setShowComparison(false);
  }, []);

  // Initialize Fuse.js for fuzzy search
  const fuse = useMemo(
    () =>
      new Fuse(tools, {
        keys: [
          { name: "name", weight: 2 },
          { name: "shortName", weight: 2 },
          { name: "whatItDoes", weight: 1.5 },
          { name: "whyItsUseful", weight: 1 },
          { name: "techStack", weight: 1 },
          { name: "keyFeatures", weight: 0.8 },
        ],
        threshold: 0.3,
        ignoreLocation: true,
      }),
    [tools]
  );

  // The tools that match the search, in the order the page shows them (core
  // first), which is also the order j and k step through.
  const { coreTools, supportingTools, filteredTools } = useMemo(() => {
    const searchTerm = searchQuery.trim();
    const matching = searchTerm ? fuse.search(searchTerm).map((result) => result.item) : tools;
    const core = matching.filter((t) => t.category === "core");
    const supporting = matching.filter((t) => t.category === "supporting");
    return { coreTools: core, supportingTools: supporting, filteredTools: [...core, ...supporting] };
  }, [fuse, searchQuery, tools]);

  // Keyboard shortcuts: "/" to focus search, j/k vim navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const inInput = ["INPUT", "TEXTAREA"].includes(target?.tagName ?? "");

      // Never hijack modifier combos (Cmd+G, Ctrl+C, ...) or keys aimed at a
      // real control: links, buttons, selects, editors, and open dialogs.
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (target?.closest("a, button, select, [contenteditable], [role=dialog]")) return;

      // Focus search on "/" key (when not in an input)
      if (e.key === "/" && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      // Clear search on Escape
      if (e.key === "Escape") {
        if (searchQuery) {
          setSearchQuery("");
          searchInputRef.current?.blur();
        }
        setFocusedToolId(null);
        return;
      }

      // Vim navigation (only when not in an input)
      if (inInput) return;

      // The arrow keys scroll the page until j, k or G has picked a tool.
      // Taking them any earlier skips the introduction at the first press.
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !focusedToolId) return;

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedToolId((prev) => {
          const idx = prev ? filteredTools.findIndex((t) => t.id === prev) : -1;
          const next = Math.min(idx + 1, filteredTools.length - 1);
          const tool = filteredTools[next];
          if (tool) {
            document.getElementById(`tool-card-${tool.id}`)?.scrollIntoView({
              behavior: reducedMotion ? "instant" : "smooth",
              block: "center",
            });
          }
          return tool?.id ?? prev;
        });
        return;
      }

      if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedToolId((prev) => {
          const idx = prev ? filteredTools.findIndex((t) => t.id === prev) : filteredTools.length;
          const next = Math.max(idx - 1, 0);
          const tool = filteredTools[next];
          if (tool) {
            document.getElementById(`tool-card-${tool.id}`)?.scrollIntoView({
              behavior: reducedMotion ? "instant" : "smooth",
              block: "center",
            });
          }
          return tool?.id ?? prev;
        });
        return;
      }

      // Enter: open details for focused tool
      if (e.key === "Enter" && focusedToolId) {
        const tool = filteredTools.find((t) => t.id === focusedToolId);
        if (tool) setSelectedTool(tool);
        return;
      }

      // g: open GitHub link for focused tool
      if (e.key === "g" && focusedToolId) {
        e.preventDefault();
        const tool = filteredTools.find((t) => t.id === focusedToolId);
        if (tool) window.open(tool.href, "_blank", "noopener,noreferrer");
        return;
      }

      // c: toggle compare mode
      if (e.key === "c") {
        e.preventDefault();
        setCompareMode((prev) => {
          if (prev) {
            setCompareIds(new Set());
            setShowComparison(false);
          }
          return !prev;
        });
        return;
      }

      // G: jump to last tool
      if (e.key === "G") {
        e.preventDefault();
        const last = filteredTools[filteredTools.length - 1];
        if (last) {
          setFocusedToolId(last.id);
          document.getElementById(`tool-card-${last.id}`)?.scrollIntoView({
            behavior: reducedMotion ? "instant" : "smooth",
            block: "center",
          });
        }
      }
    };

    // Capture phase, so this page's keys win over the site-wide shortcuts
    // (also on window) regardless of which listener registered first: "/" must
    // focus this search, as its kbd hint says, not open the command palette.
    // Keys handled here call preventDefault, and useKeyboardShortcuts skips
    // events that are already defaultPrevented.
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [searchQuery, filteredTools, focusedToolId, reducedMotion]);

  const hasResults = filteredTools.length > 0;
  const isSearching = searchQuery.trim().length > 0;

  // Defensive: handle empty tools array
  if (tools.length === 0) {
    return (
      <div className={cn("py-16", className)}>
        <p className="text-slate-400">No tools to display.</p>
      </div>
    );
  }

  const renderCard = (tool: TldrFlywheelTool) => (
    // The id is a public hash target (the homepage links to /tldr#tool-card-dcg).
    <div key={tool.id} id={`tool-card-${tool.id}`} className="scroll-mt-36">
      <TldrToolCard
        tool={tool}
        allTools={tools}
        onMobileTap={compareMode ? undefined : handleMobileTap}
        isFocused={focusedToolId === tool.id}
        isCompareMode={compareMode}
        isSelectedForCompare={compareIds.has(tool.id)}
        onToggleCompare={toggleCompareSelection}
      />
    </div>
  );

  return (
    // data-shortcuts-off: the grid owns j/k/g/c/G roving-focus keys, so the
    // global single-key shortcuts must not fire while a card has focus.
    <div className={className} data-shortcuts-off>
      <div className="flex flex-col gap-3 min-[360px]:flex-row">
        <ToolSearchBar query={searchQuery} onQueryChange={setSearchQuery} inputRef={searchInputRef} />
        <button
          type="button"
          onClick={() => {
            if (compareMode) {
              exitCompareMode();
            } else {
              setCompareMode(true);
            }
          }}
          className={cn("btn-secondary shrink-0", compareMode && "border-brand text-brand hover:border-brand")}
        >
          <GitCompare className="h-4 w-4" aria-hidden="true" />
          {compareMode ? "Exit Compare" : "Compare"}
        </button>
      </div>

      {isSearching && (
        <p role="status" aria-live="polite" className="mt-3 text-[0.9375rem] tabular-nums text-slate-400">
          {hasResults
            ? `Showing ${filteredTools.length} of ${tools.length} tools`
            : "No tools match your search"}
        </p>
      )}

      {/* Compare mode tray */}
      {compareMode && compareIds.size > 0 && (
        <div className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-xl border border-slate-600 bg-slate-900 py-2 pl-5 pr-2 shadow-lg">
          <span className="text-[0.9375rem] font-medium tabular-nums text-slate-100">
            {compareIds.size} of 3 selected
          </span>
          {compareIds.size >= 2 && (
            <button type="button" onClick={() => setShowComparison(true)} className="btn-primary btn-compact">
              Compare
            </button>
          )}
          <button
            type="button"
            onClick={exitCompareMode}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
            aria-label="Exit compare mode"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {isSearching && !hasResults && (
        <EmptySearchState query={searchQuery} onClear={handleClearSearch} />
      )}

      {coreTools.length > 0 && (
        <ToolSection
          id="core-tools"
          title="Core Flywheel Tools"
          description="The ones I use every day. Each makes the others more powerful."
          count={coreTools.length}
        >
          {coreTools.map(renderCard)}
        </ToolSection>
      )}

      {supportingTools.length > 0 && (
        <ToolSection
          id="supporting-tools"
          title="Supporting Tools"
          description="For more specific jobs: saving images from share links, searching an X archive, and turning source code into a prompt."
          count={supportingTools.length}
        >
          {supportingTools.map(renderCard)}
        </ToolSection>
      )}

      {/* Comparison Bottom Sheet */}
      <BottomSheet
        isOpen={showComparison && compareTools.length >= 2}
        onClose={() => setShowComparison(false)}
        title={`Comparing ${compareTools.length} Tools`}
        maxHeight={90}
      >
        {/* Focusable so keyboard users can scroll the table sideways. */}
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tool comparison">
          <table className="w-full min-w-[560px] table-fixed text-left align-top text-sm leading-relaxed text-slate-400">
            <thead>
              <tr>
                <td className="w-28" />
                {compareTools.map((tool) => (
                  <th
                    key={tool.id}
                    scope="col"
                    className="px-3 pb-3 font-display text-xl font-semibold tracking-tight text-slate-100"
                  >
                    {tool.shortName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700 border-t border-slate-700 [&_td]:px-3 [&_td]:py-4 [&_td]:align-top [&_th]:align-top">
              <tr>
                <RowHeader>What It Does</RowHeader>
                {compareTools.map((tool) => (
                  <td key={tool.id} className="text-slate-300">{tool.whatItDoes}</td>
                ))}
              </tr>
              <tr>
                <RowHeader>Stars</RowHeader>
                {compareTools.map((tool) => (
                  <td key={tool.id} className="tabular-nums text-slate-300">
                    {tool.stars ? formatStarCountFull(tool.stars) : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <RowHeader>Tech Stack</RowHeader>
                {compareTools.map((tool) => (
                  <td key={tool.id}>{tool.techStack.join(", ")}</td>
                ))}
              </tr>
              <tr>
                <RowHeader>Key Features</RowHeader>
                {compareTools.map((tool) => (
                  <td key={tool.id}>
                    <ul className="list-disc space-y-1 pl-4 marker:text-slate-600">
                      {tool.keyFeatures.slice(0, 3).map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <RowHeader>Synergies</RowHeader>
                {compareTools.map((tool) => (
                  <td key={tool.id}>
                    <ul className="flex flex-wrap gap-x-3">
                      {tool.synergies.map((s) => {
                        const linked = tools.find((t) => t.id === s.toolId);
                        if (!linked) return null;
                        const isInCompare = compareIds.has(s.toolId);
                        return (
                          <li key={s.toolId} className={cn(isInCompare && "font-semibold text-brand")}>
                            {linked.shortName}{isInCompare ? " ✓" : ""}
                          </li>
                        );
                      })}
                      {tool.synergies.length === 0 && <li>—</li>}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </BottomSheet>

      {/* Mobile Bottom Sheet for tool details */}
      <BottomSheet
        isOpen={!!selectedTool}
        onClose={handleCloseSheet}
        title={selectedTool?.shortName}
        maxHeight={85}
      >
        {selectedTool && (
          <>
            <div className="flex items-center justify-between gap-4">
              {selectedTool.stars ? <ToolStars stars={selectedTool.stars} /> : null}
              <a
                href={selectedTool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-brand inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-medium"
              >
                View on GitHub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <h3 className="mt-3 text-[0.9375rem] font-semibold text-slate-200">What It Does</h3>
            <p className="text-pretty-pro mb-5 mt-1 text-[0.9375rem] leading-relaxed text-slate-300">
              {selectedTool.whatItDoes}
            </p>
            <ToolDetails tool={selectedTool} allTools={tools} headingAs="h3" />
          </>
        )}
      </BottomSheet>
    </div>
  );
}

export default TldrToolGrid;
