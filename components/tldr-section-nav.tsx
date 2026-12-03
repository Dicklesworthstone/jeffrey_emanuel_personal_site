"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
  // back to the top-12/md:top-16 classes).
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const observersRef = useRef<IntersectionObserver[]>([]);

  // The site header's padding is spring-animated (taller at the top of the
  // page), so a static offset leaves this nav tucked under it. Measure instead.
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
  // its height (~69px) and unmounting pulled it back up, a layout shift each
  // time. Hidden, it is inert so its buttons cannot take focus.
  return (
    <motion.nav
      initial={false}
      animate={
        visible
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: reducedMotion ? 0 : -10 }
      }
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
      role="navigation"
      aria-label="Page sections"
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "sticky top-12 z-40 border-b border-white/5 bg-slate-950/80 backdrop-blur-lg md:top-16",
        !visible && "pointer-events-none",
        className
      )}
      style={headerHeight !== null ? { top: headerHeight } : undefined}
    >
      <div className="container mx-auto flex gap-1 overflow-x-auto px-4 py-2 sm:gap-4 sm:px-6 sm:py-3">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              type="button"
              key={section.id}
              onClick={() => handleNavigate(section.id)}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "relative min-h-11 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:py-2 sm:text-sm",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50",
                isActive
                  ? "text-white"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              {/* Active underline indicator */}
              {isActive && (
                <motion.span
                  layoutId="section-nav-indicator"
                  className="absolute inset-x-1 -bottom-2 h-0.5 rounded-full bg-violet-500 sm:-bottom-3"
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}
              <span className="hidden sm:inline">{section.label}</span>
              <span className="sm:hidden">{section.shortLabel}</span>
              {section.count > 0 && (
                <span className="ml-1 text-slate-500">
                  ({section.count})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}

export default TldrSectionNav;
