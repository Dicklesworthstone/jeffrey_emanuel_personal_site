"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { List, X } from "lucide-react";
import type { TocHeading } from "@/lib/extract-headings";
import { cn } from "@/lib/utils";

interface TableOfContentsProps {
  headings: TocHeading[];
}

/**
 * Floating table of contents with scroll-spy functionality.
 * Shows current section and provides quick navigation.
 *
 * Layout: the text column is `max-w-2xl` and centered, so its right edge sits
 * at `50% + 21rem`. The fixed sidebar is anchored to `50% + 26rem` and only
 * shown from the 2xl breakpoint (1536px), where
 * `50% + 26rem + 16rem = 1440px` still fits inside the viewport. Between
 * 1280px and 1535px a right-anchored sidebar would overlap the text, so those
 * widths use the floating toggle + panel instead.
 */
export default function TableOfContents({ headings }: TableOfContentsProps) {
  const defaultHeadingId = headings[0]?.id ?? "";
  const [activeId, setActiveId] = useState<string>(defaultHeadingId);
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Scroll-spy: the current section is the one whose heading was the last to pass
  // a line 30% down the window. The observed area reaches far above the window, so
  // a heading keeps counting while it is anywhere above that line; watching only
  // the window left the wrong section marked after scrolling back up or jumping.
  useEffect(() => {
    if (headings.length === 0) return;
    if (typeof IntersectionObserver === "undefined") return;

    const passedIds = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            passedIds.add(entry.target.id);
          } else {
            passedIds.delete(entry.target.id);
          }
        });

        const current = headings.findLast((h) => passedIds.has(h.id)) ?? headings[0];
        setActiveId(current.id);
      },
      { rootMargin: "1000000px 0px -70% 0px" }
    );

    // Observe all headings
    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [headings]);

  // Smooth scroll to heading (offset by the fixed header) and sync the URL hash
  const scrollToHeading = useCallback(
    (id: string) => {
      const element = document.getElementById(id);
      if (!element) return;

      const headerElement = document.querySelector("header");
      const headerHeight = headerElement
        ? headerElement.getBoundingClientRect().height
        : 88;
      const offset = headerHeight + 12;
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      // Before scrolling, so the Back button returns to where the reader was.
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      // As with a native anchor, the next Tab continues from the section, so the
      // panel must not hand focus back to its toggle button as it closes.
      previousFocusRef.current = null;
      element.tabIndex = -1;
      element.focus({ preventScroll: true });
      setIsOpen(false);
    },
    [prefersReducedMotion]
  );

  const handleHeadingClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      // Let modified clicks (open in new tab, etc.) behave like a normal link.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      scrollToHeading(id);
    },
    [scrollToHeading]
  );

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Dialog focus management: move focus into the panel on open and hand it
  // back to whatever opened it (the toggle button) on close.
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      closeButtonRef.current?.focus();
      return;
    }
    const previous = previousFocusRef.current;
    previousFocusRef.current = null;
    if (previous && previous.isConnected) previous.focus();
  }, [isOpen]);

  // The panel is modal, so Tab goes round inside it instead of into the page behind.
  const keepTabInside = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const stops = event.currentTarget.querySelectorAll<HTMLElement>("a, button");
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (document.activeElement !== (event.shiftKey ? first : last)) return;
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  };

  // Don't render if no headings
  if (headings.length === 0) return null;

  const resolvedActiveId = headings.some((h) => h.id === activeId)
    ? activeId
    : defaultHeadingId;

  return (
    <>
      {/* Mobile/Tablet/Desktop < 2xl: Floating toggle button */}
      <div className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-4 z-40 2xl:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg transition-colors",
            isOpen
              ? "border-brand bg-brand text-on-brand"
              : "border-slate-600 bg-slate-900 text-slate-200 hover:border-slate-500 hover:text-white"
          )}
          aria-label="Toggle table of contents"
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <List className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Contents</span>
            </>
          )}
        </button>
      </div>

      {/* Floating panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 cursor-pointer bg-[#000]/50 2xl:hidden"
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 w-72 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl 2xl:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Table of contents"
              onKeyDown={keepTabInside}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-100">Contents</p>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="-m-2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-white"
                  aria-label="Close table of contents"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <nav
                aria-label="Table of contents"
                className="max-h-[min(50dvh,var(--mobile-viewport-height,50vh))] overflow-y-auto"
              >
                <ul className="space-y-1">
                  {headings.map((heading) => {
                    const isActive = resolvedActiveId === heading.id;
                    return (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          onClick={(event) => handleHeadingClick(event, heading.id)}
                          aria-current={isActive ? "location" : undefined}
                          className={cn(
                            "block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                            heading.level === 3 && "pl-6",
                            isActive
                              ? "bg-slate-800 font-medium text-brand"
                              : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                          )}
                        >
                          <span className="line-clamp-2">{heading.text}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Wide desktop (2xl+): sidebar anchored beside the reading column */}
      <aside className="hidden 2xl:block fixed top-32 left-[calc(50%+26rem)] w-64 max-h-[min(calc(100vh-160px),calc(100dvh-160px))] overflow-y-auto">
        <p className="mb-3 pl-4 text-sm font-semibold text-slate-100">On this page</p>
        <nav aria-label="Table of contents">
          <ul className="border-l border-slate-700">
            {headings.map((heading) => {
              const isActive = resolvedActiveId === heading.id;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    onClick={(event) => handleHeadingClick(event, heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors",
                      heading.level === 3 && "pl-7",
                      isActive
                        ? "border-brand font-medium text-slate-100"
                        : "border-transparent text-slate-400 hover:text-slate-100"
                    )}
                  >
                    <span className="line-clamp-2">{heading.text}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
