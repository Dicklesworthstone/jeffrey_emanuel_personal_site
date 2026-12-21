"use client";

import { useCallback } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  /** "compact": icon button for the header bars. "labeled": full-width switch row for the mobile drawer. */
  variant?: "compact" | "labeled";
  className?: string;
}

/*
  Both icons are always rendered and the `light:` variant picks one. The server
  can't know the visitor's theme (it assumes dark), so this keeps the first
  paint correct for a light-mode visitor without a hydration mismatch.
*/
function ThemeIcon() {
  return (
    <>
      <Moon aria-hidden="true" className="h-[1.125rem] w-[1.125rem] light:hidden" />
      <Sun aria-hidden="true" className="hidden h-[1.125rem] w-[1.125rem] light:block" />
    </>
  );
}

export default function ThemeToggle({ variant = "compact", className }: ThemeToggleProps) {
  const { theme, hydrated, toggleTheme } = useTheme();
  const { lightTap } = useHapticFeedback();
  const isDark = theme === "dark";

  // `click` only fires for a real tap (never after a scroll gesture), so the
  // haptic needs no pointer-travel guard here.
  const handleClick = useCallback(() => {
    lightTap();
    toggleTheme();
  }, [lightTap, toggleTheme]);

  const actionLabel = !hydrated
    ? "Switch color theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  if (variant === "labeled") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Dark mode"
        onClick={handleClick}
        className={cn(
          "flex min-h-12 w-full items-center justify-between rounded-lg border border-slate-700 px-4 font-medium text-slate-200 transition-colors hover:bg-slate-900",
          className
        )}
      >
        <span className="flex items-center gap-3">
          <ThemeIcon />
          Appearance
        </span>
        <span className="text-[0.9375rem] text-slate-400">
          <span className="light:hidden">Dark</span>
          <span className="hidden light:inline">Light</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={actionLabel}
      title={`${actionLabel} (T)`}
      onClick={handleClick}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-white",
        className
      )}
    >
      <ThemeIcon />
    </button>
  );
}
