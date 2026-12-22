"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X, Search } from "lucide-react";
import { useState, useEffect, useRef } from "react";
// Root-layout chrome: import from the small site-config module, not lib/content,
// so every route doesn't ship the full content chunk (see lib/site-config.ts).
import { headerNavItems, mobileNavItems, siteConfig } from "@/lib/site-config";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import { cn } from "@/lib/utils";
import NavItem from "@/components/nav-item";
import ThemeToggle from "@/components/theme-toggle";

interface SiteHeaderProps {
  onOpenCommandPalette?: () => void;
}

export default function SiteHeader({ onOpenCommandPalette }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Back and forward change the page without a tap on a menu link, so close on
  // the change itself, or the menu covers the new page and keeps it locked.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setOpen(false);
  }
  // Initialize with Mac default to match SSR, update after hydration
  const [shortcutModifier, setShortcutModifier] = useState<"Cmd" | "Ctrl">("Cmd");
  const { lightTap } = useHapticFeedback();
  const prefersReducedMotion = useReducedMotion();
  const resolvedPath = pathname ?? "";
  const shortcutDisplayKey = shortcutModifier === "Cmd" ? "⌘" : "Ctrl+";
  const shortcutAriaKeys = shortcutModifier === "Cmd" ? "Meta+K" : "Control+K";

  // On the consulting page itself the pitch is already on screen, so the CTA
  // jumps to the inquiry form instead of reloading the same page.
  const ctaHref = resolvedPath === "/consulting" ? "#consulting-inquiry" : "/consulting";

  const { scrollY } = useScroll();

  // The bar is the canvas colour at the top of the page and gains a rule once
  // content scrolls under it. One coarse boolean, no per-frame work.
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 8;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Detect OS for meta key - must run after hydration to avoid mismatch
  useEffect(() => {
    const isMac = typeof navigator !== "undefined" &&
      (/Mac|iPod|iPhone|iPad/.test(navigator.platform) ||
       /Macintosh|Mac OS X/i.test(navigator.userAgent));

    if (!isMac) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Required for SSR hydration safety
      setShortcutModifier("Ctrl");
    }
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return resolvedPath === "/";
    return resolvedPath.startsWith(href);
  };

  // Lock body scroll when menu is open
  useBodyScrollLock(open);

  // The menu only exists below lg. Turning a tablet sideways hides it, so close
  // it too, or the page stays locked with nothing on screen to unlock it.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  const menuRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  // Modal semantics for the mobile menu: Escape closes, Tab cycles within,
  // and focus returns to the toggle after dismissal.
  useEffect(() => {
    if (!open) return;

    const menu = menuRef.current;
    const toggle = menuToggleRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(
        menu?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );

    focusables()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !menu?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !menu?.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      (toggle ?? previouslyFocused)?.focus();
    };
  }, [open]);

  return (
    <>
      <header
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "fixed top-0 left-0 right-0 z-[90] border-b bg-slate-950 transition-[border-color] duration-200 ease-out",
          scrolled || open ? "border-slate-700" : "border-transparent"
        )}
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingRight: "var(--scrollbar-width, 0px)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex h-11 items-center whitespace-nowrap font-display text-lg font-bold tracking-tight text-slate-100 transition-colors hover:text-brand sm:text-xl"
            onClick={() => setOpen(false)}
          >
            {siteConfig.name}
          </Link>

          {/* Desktop nav, from lg (1024px) up. Six links, search, theme and the
              CTA take ~800px of the 960px available there. */}
          <nav className="hidden items-center lg:flex" aria-label="Main navigation">
            {headerNavItems.map((item) => (
              <NavItem
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
              />
            ))}

            {/* Its name comes from its content (screen-reader-only "Search")
                rather than an aria-label, so the visible "⌘K" never disagrees
                with the accessible name (WCAG 2.5.3). The shortcut is exposed
                through aria-keyshortcuts instead. */}
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="ml-3 flex h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
              aria-keyshortcuts={shortcutAriaKeys}
            >
              <Search className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              <span className="sr-only">Search</span>
              <kbd
                aria-hidden="true"
                className="hidden rounded border border-slate-700 px-1.5 py-0.5 font-sans text-xs font-medium text-slate-400 xl:inline-block"
                suppressHydrationWarning
              >
                {shortcutDisplayKey}K
              </kbd>
            </button>

            <ThemeToggle variant="compact" />

            <Link href={ctaHref} data-cta="header" className="btn-primary btn-compact ml-3 whitespace-nowrap">
              Work with me
            </Link>
          </nav>

          {/* Below lg the links collapse into the full-screen menu, but the
              CTA stays in the bar at every width. Search lives in the menu;
              the theme button joins the bar from sm up. */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle variant="compact" className="hidden sm:flex" />

            {!open && (
              <Link href={ctaHref} data-cta="header" className="btn-primary btn-compact whitespace-nowrap max-[359px]:hidden">
                Work with me
              </Link>
            )}

            <button
              type="button"
              ref={menuToggleRef}
              className="relative z-[95] inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-900"
              onClick={() => setOpen((v) => !v)}
              onTouchStart={lightTap}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-slate-950 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            {/* The header's own toggle (z-95) stays on top of this overlay and
                closes it for pointer users. It sits outside this dialog
                subtree, so aria-modal hides it from assistive tech: the "Close
                menu" button at the foot is the in-dialog close control. */}
            <nav className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-8 pt-[calc(5rem+env(safe-area-inset-top,0px))] sm:px-6">
              <ul>
                {mobileNavItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href} className="border-b border-slate-700">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-13 items-center font-display text-2xl font-medium tracking-tight",
                          active ? "text-brand" : "text-slate-100"
                        )}
                        onClick={() => {
                          lightTap();
                          setOpen(false);
                        }}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 grid gap-3">
                <Link href="/contact" data-cta="mobile-menu" className="btn-primary w-full" onClick={() => setOpen(false)}>
                  Get in touch
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenCommandPalette?.();
                  }}
                  className="btn-secondary w-full"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Search the site
                </button>

                <ThemeToggle variant="labeled" />

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mx-auto inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold text-slate-400 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Close menu
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
