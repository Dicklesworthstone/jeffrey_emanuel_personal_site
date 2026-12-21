"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
import { getScrollMetrics } from "@/lib/utils";

const CIRCLE_RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  // Progress lives in a motion value so the ring updates without re-rendering
  // React on every scroll frame; only the coarse visibility boolean is state.
  const progress = useMotionValue(0);
  const dashOffset = useTransform(progress, (p) => CIRCUMFERENCE * (1 - p));
  const { mediumTap } = useHapticFeedback();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let ticking = false;

    const measure = () => {
      const { scrollTop, progress: scrollProgress } = getScrollMetrics();
      progress.set(scrollProgress);
      const next = scrollTop > 400;
      setIsVisible((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          measure();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // The initial measure reads scrollHeight/clientHeight; doing that inside
    // the hydration commit forces a synchronous layout of the still-dirty
    // page. Defer it to an idle slice after the browser's own first layout;
    // a real scroll event still measures via the listener immediately.
    let initialMeasure: { id: number; type: "idle" | "timeout" } | null = null;
    const runInitialMeasure = () => {
      initialMeasure = null;
      measure();
    };
    if ("requestIdleCallback" in window) {
      initialMeasure = { id: window.requestIdleCallback(runInitialMeasure, { timeout: 500 }), type: "idle" };
    } else {
      initialMeasure = { id: setTimeout(runInitialMeasure, 200) as unknown as number, type: "timeout" };
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (!initialMeasure) return;
      if (initialMeasure.type === "idle") {
        window.cancelIdleCallback?.(initialMeasure.id);
      } else {
        clearTimeout(initialMeasure.id);
      }
      initialMeasure = null;
    };
  }, [progress]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 20 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
          onClick={scrollToTop}
          onTouchStart={mediumTap}
          className="fixed bottom-[max(1.5rem,calc(1.5rem+env(safe-area-inset-bottom)))] right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 shadow-lg transition-colors hover:text-white sm:right-6"
          aria-label="Scroll to top"
        >
          {/* Progress ring */}
          <svg
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <motion.circle
              cx="24"
              cy="24"
              r={CIRCLE_RADIUS}
              fill="none"
              className="stroke-brand"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              style={{ strokeDashoffset: dashOffset }}
            />
          </svg>
          <ArrowUp className="relative h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
