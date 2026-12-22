"use client";

import {
  useState,
  useCallback,
  useRef,
  useEffect,
  useLayoutEffect,
  useId,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";
import BottomSheet from "@/components/bottom-sheet";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

// Pixels. The width is the tooltip's own w-80.
const TOOLTIP_WIDTH = 320;
const TRIGGER_GAP = 12;
const EDGE_GAP = 16;

interface TooltipShellProps {
  /** The content to show as the trigger */
  children: ReactNode;
  /** The content to show inside the tooltip/sheet */
  tooltipContent: ReactNode;
  /** The content to show inside the bottom sheet (mobile) */
  sheetContent: ReactNode;
  /** Optional: title for the mobile sheet */
  title?: string;
  /** Optional: additional class names for the trigger */
  className?: string;
  /** Optional: aria-label for accessibility */
  ariaLabel?: string;
  /** Optional: color theme (default: cyan) */
  variant?: "cyan" | "purple" | "emerald" | "amber" | "orange" | "rose" | "blue";
  /** Optional: accent color for dynamic theme */
  accentColor?: string;
  /** Optional: class name for the portal wrapper to preserve scoped styles */
  portalClassName?: string;
}

/**
 * A robust, reusable shell for tooltips (desktop) and bottom sheets (mobile).
 * Standardized across all articles to prevent "UI traps" and layout inconsistencies.
 */
export function TooltipShell({
  children,
  tooltipContent,
  sheetContent,
  title,
  className,
  ariaLabel,
  variant = "cyan",
  accentColor,
  portalClassName,
}: TooltipShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const descriptionId = useId();
  const [tooltipLayout, setTooltipLayout] = useState<{
    position: "top" | "bottom";
    style: CSSProperties;
  }>({ position: "top", style: {} });
  
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const prefersReducedMotion = useReducedMotion();

  const canUsePortal = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || isMobile) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const offsetWidth = triggerRef.current.offsetWidth;

    // Above the word if it fits there, otherwise on whichever side has more room.
    // scrollHeight, because it stays the full height while maxHeight is in force.
    const height = (tooltipRef.current?.scrollHeight ?? 0) + 2; // both borders
    const roomAbove = rect.top - TRIGGER_GAP - EDGE_GAP;
    const roomBelow = window.innerHeight - rect.bottom - TRIGGER_GAP - EDGE_GAP;
    const position = height <= roomAbove || roomAbove >= roomBelow ? "top" : "bottom";
    const room = position === "top" ? roomAbove : roomBelow;

    // Center tooltip on trigger but keep within screen bounds
    let left = rect.left + offsetWidth / 2 - TOOLTIP_WIDTH / 2;
    left = Math.max(EDGE_GAP, Math.min(left, window.innerWidth - TOOLTIP_WIDTH - EDGE_GAP));

    setTooltipLayout({
      position,
      style: {
        left,
        ...(position === "top"
          ? { bottom: window.innerHeight - rect.top + TRIGGER_GAP }
          : { top: rect.bottom + TRIGGER_GAP }),
        // Too tall for either side: scroll inside instead of running off the screen.
        ...(height > room && { maxHeight: room, overflowY: "auto" }),
      },
    });
  }, [isMobile]);

  // Before paint, so the tooltip never shows in the wrong place first.
  useLayoutEffect(() => {
    if (isOpen && !isMobile) {
      window.addEventListener("scroll", updatePosition, { passive: true });
      window.addEventListener("resize", updatePosition);
      updatePosition();
    }
    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, isMobile, updatePosition]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      // Sheet mode for narrow viewports or any touch-first device (iPad
      // included). The sheet itself is no longer hidden at any breakpoint, so
      // this single decision is the only visibility owner.
      const narrowViewport = window.matchMedia("(max-width: 767px)").matches;
      const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
      setIsMobile(narrowViewport || coarsePointer);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleMouseEnter = useCallback(() => {
    const touchEnvironment =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isMobile || touchEnvironment) return;
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    openTimeoutRef.current = setTimeout(() => setIsOpen(true), 250);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    const touchEnvironment =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isMobile || touchEnvironment) return;
    if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => setIsOpen(false), 150);
  }, [isMobile]);

  const handleFocus = useCallback(() => {
    const touchEnvironment =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isMobile || touchEnvironment) return;
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    setIsOpen(true);
  }, [isMobile]);

  const handleBlur = useCallback(
    (e: React.FocusEvent) => {
      const touchEnvironment =
        typeof window !== "undefined" &&
        window.matchMedia("(hover: none), (pointer: coarse)").matches;
      if (isMobile || touchEnvironment) return;
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      const relatedTarget = e.relatedTarget as Node | null;
      if (relatedTarget && tooltipRef.current?.contains(relatedTarget)) return;
      closeTimeoutRef.current = setTimeout(() => setIsOpen(false), 150);
    },
    [isMobile]
  );

  const handleClick = useCallback(() => {
    const touchEnvironment =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isMobile || touchEnvironment) {
      setIsOpen(true);
    }
  }, [isMobile]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const touchEnvironment =
          typeof window !== "undefined" &&
          window.matchMedia("(hover: none), (pointer: coarse)").matches;
        if (isMobile || touchEnvironment) {
          setIsOpen(true);
        } else {
          setIsOpen((prev) => !prev);
        }
      }
    },
    [isMobile, isOpen]
  );

  const handleClose = useCallback(() => setIsOpen(false), []);

  // Desktop tooltip: Escape anywhere and pointer-down outside both the trigger
  // and the tooltip dismiss it (previously only mouseleave/blur timers could).
  useEffect(() => {
    if (!isOpen || isMobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t) return;
      if (triggerRef.current?.contains(t) || tooltipRef.current?.contains(t)) return;
      setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, isMobile]);

  const variantStyles = {
    cyan: "#22d3ee",
    purple: "#a855f7",
    emerald: "#10b981",
    amber: "#f59e0b",
    orange: "#f97316",
    rose: "#f43f5e",
    blue: "#3b82f6",
  };

  const themeColor = accentColor || variantStyles[variant];

  return (
    <>
      <span
        ref={triggerRef}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          // Visible keyboard focus by default so no consumer can forget it;
          // the ring takes the trigger's own text colour.
          "appearance-none bg-transparent border-none p-0 m-0 text-inherit font-inherit text-left cursor-help inline rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
          className
        )}
        role="button"
        tabIndex={0}
        // The visible word stays the accessible name (an aria-label here
        // replaced "alpha" with "Explain term: Alpha" mid-sentence for
        // screen-reader users); the purpose is exposed as a description.
        aria-describedby={descriptionId}
        aria-expanded={isOpen}
      >
        {children}
        {/* aria-hidden keeps this out of the role="button" accessible name;
            aria-describedby still resolves hidden text for the description. */}
        <span id={descriptionId} className="sr-only" aria-hidden="true">
          {ariaLabel ?? "Definition available"}
        </span>
      </span>

      {/* Desktop Tooltip */}
      {canUsePortal &&
        createPortal(
          <AnimatePresence>
            {isOpen && !isMobile && (
              <motion.div
                ref={tooltipRef}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: tooltipLayout.position === "top" ? 8 : -8,
                        scale: 0.95,
                      }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: tooltipLayout.position === "top" ? 8 : -8,
                        scale: 0.95,
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.12 }
                    : { type: "spring", stiffness: 400, damping: 30 }
                }
                className="fixed z-[10000] w-80 max-w-[calc(100vw-2rem)] overscroll-contain rounded-2xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl backdrop-blur-2xl"
                style={tooltipLayout.style}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onBlur={(e: React.FocusEvent) => {
                  const relatedTarget = e.relatedTarget as Node | null;
                  if (
                    relatedTarget &&
                    triggerRef.current?.contains(relatedTarget)
                  )
                    return;
                  if (
                    relatedTarget &&
                    tooltipRef.current?.contains(relatedTarget)
                  )
                    return;
                  closeTimeoutRef.current = setTimeout(
                    () => setIsOpen(false),
                    150
                  );
                }}
              >
                {/* Theme Bar */}
                <div 
                  className={cn(
                    "absolute inset-x-0 h-1",
                    tooltipLayout.position === "top" ? "top-0 rounded-t-2xl" : "bottom-0 rounded-b-2xl"
                  )}
                  style={{ 
                    background: `linear-gradient(to right, ${themeColor}40, ${themeColor}, ${themeColor}40)` 
                  }}
                />
                {/* The scope class styles a whole article, position and background
                    included, so it goes inside the panel and never on it. */}
                <div className={cn("!bg-transparent", portalClassName)}>{tooltipContent}</div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Mobile Bottom Sheet */}
      {canUsePortal &&
        createPortal(
          <BottomSheet
            isOpen={isOpen && isMobile}
            onClose={handleClose}
            title={title}
          >
            {/* The scope class brings the article's page background, a shade off the sheet's. */}
            <div className={cn("pb-4 !bg-transparent", portalClassName)}>
              {sheetContent}
            </div>
          </BottomSheet>,
          document.body
        )}
    </>
  );
}
