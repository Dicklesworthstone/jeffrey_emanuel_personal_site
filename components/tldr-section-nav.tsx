"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

// =============================================================================
// TYPES
// =============================================================================

interface SectionDef {
  id: string;
  label: string;
  shortLabel: string;
  count: number;
}

interface TldrSectionNavProps {
  sections: SectionDef[];
  /** ID of the element that, once scrolled past, triggers the nav to appear */
  triggerElementId: string;
  className?: string;
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function TldrSectionNav({
  sections,
  triggerElementId,
  className,
}: TldrSectionNavProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion ?? false;
  const [visible, setVisible] = useState(false);
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");
  // Measured height of the fixed site header; null until measured (SSR falls
  // back to the top-16 class).
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const observersRef = useRef<IntersectionObserver[]>([]);

  // Measured rather than assumed, so a change to the site header cannot leave
  // this bar tucked under it.
  useEffect(() => {
    const headers = Array.from(document.querySelectorAll<HTMLElement>("header"));
    const header =
      headers.find((el) => {
        const position = window.getComputedStyle(el).position;
        return position === "fixed" || position === "sticky";
      }) ?? headers[0];
    if (!header) return;

    const measure = () => {
      setHeaderHeight(Math.round(header.getBoundingClientRect().height));
    };
    const frame = window.requestAnimationFrame(measure);

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(header);

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  // Show nav after scrolling past the trigger element
  useEffect(() => {
    const trigger = document.getElementById(triggerElementId);
    if (!trigger) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(trigger);
    return () => observer.disconnect();
  }, [triggerElementId]);

  // Track which section is in view
  useEffect(() => {
    // Disconnect previous observers
    observersRef.current.forEach((o) => o.disconnect());
    observersRef.current = [];

    const newObservers = sections.map((section) => {
      const element = document.getElementById(section.id);
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(section.id);
          }
        },
        { rootMargin: "-40% 0px -40% 0px" }
      );
      if (element) observer.observe(element);
      return observer;
    });

    observersRef.current = newObservers;
    return () => newObservers.forEach((o) => o.disconnect());
  }, [sections]);

  // Scroll to section on click
  const handleNavigate = useCallback(
    (sectionId: string) => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({
          behavior: reducedMotion ? "instant" : "smooth",
          block: "start",
        });
      }
    },
    [reducedMotion]
  );

  if (sections.length === 0) return null;

  // Always rendered, only faded: a sticky bar sits in the page flow, so
  // mounting it when the hero scrolled away pushed everything below down by
  // its height and unmounting pulled it back up, a layout shift each time.
  // Hidden, it is inert so its buttons cannot take focus.
  return (
    <nav
      role="navigation"
      aria-label="Page sections"
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "sticky top-16 z-40 border-b border-slate-700 bg-slate-950 transition-opacity duration-200 ease-out motion-reduce:transition-none",
        !visible && "pointer-events-none opacity-0",
        className
      )}
      style={headerHeight !== null ? { top: headerHeight } : undefined}
    >
      <div className="no-scrollbar mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 sm:gap-8 sm:px-6 lg:px-8">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              type="button"
              key={section.id}
              onClick={() => handleNavigate(section.id)}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "min-h-12 whitespace-nowrap border-b-2 border-transparent text-[0.9375rem] font-medium transition-colors",
                // Inset ring: the scroll container would clip the global outline.
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand",
                isActive ? "border-brand text-slate-100" : "text-slate-400 hover:text-slate-100"
              )}
            >
              <span className="hidden sm:inline">{section.label}</span>
              <span className="sm:hidden">{section.shortLabel}</span>
              {section.count > 0 && (
                <span className="ml-1.5 tabular-nums text-slate-500">({section.count})</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default TldrSectionNav;
