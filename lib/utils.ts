import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The hue of item `index` of `count` arranged in a circle: the six spectrum
 * stops in app/globals.css spread evenly around it, each blending into the next.
 */
export function spectrumHue(index: number, count: number): string {
  const position = (index / count) * 6;
  const stop = Math.floor(position);
  const share = Math.round((position - stop) * 100);
  return `color-mix(in oklab, var(--spectrum-${stop + 1}), var(--spectrum-${((stop + 1) % 6) + 1}) ${share}%)`;
}

/**
 * Format a date string (YYYY-MM-DD) to "Month Day, Year"
 * safely handling timezones to avoid hydration mismatch.
 * Treats the input date as UTC.
 */
export function formatDate(dateString: string): string {
  if (!dateString) return "";

  // Create date object from string (interpreted as UTC if ISO 8601 YYYY-MM-DD)
  // We append T00:00:00Z to ensure it's treated as UTC midnight
  const date = new Date(dateString.includes("T") ? dateString : `${dateString}T00:00:00Z`);

  // Handle invalid date strings
  if (Number.isNaN(date.getTime())) {
    return dateString; // Return original string as fallback
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC", // Force UTC display
  }).format(date);
}

let cachedWebGLSupport: boolean | null = null;

/**
 * Probe once whether a WebGL context can actually be created. Mounting an R3F
 * <Canvas> on a machine without GPU/WebGL throws an uncatchable async error
 * ("Error creating WebGL context"), so callers should check this first and
 * render their static fallback instead.
 */
export function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;

  try {
    // failIfMajorPerformanceCaveat: software rasterizers (e.g. SwiftShader)
    // pass a plain probe but fail or crawl under a real three.js scene — treat
    // them as unsupported and show the static fallback instead.
    const attrs: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true };
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", attrs) ?? canvas.getContext("webgl", attrs);
    cachedWebGLSupport = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

/**
 * Cross-browser scroll metrics for mobile/desktop.
 * Some engines report scroll state on body, others on documentElement/scroller.
 */
export function getScrollMetrics() {
  if (typeof window === "undefined") {
    return {
      scrollTop: 0,
      maxScroll: 0,
      progress: 0,
    };
  }

  const docEl = document.documentElement;
  const body = document.body;
  const scroller = document.scrollingElement as HTMLElement | null;

  const scrollTop = Math.max(
    window.scrollY || 0,
    scroller?.scrollTop || 0,
    docEl.scrollTop || 0,
    body.scrollTop || 0
  );

  const scrollHeight = Math.max(
    scroller?.scrollHeight || 0,
    docEl.scrollHeight || 0,
    body.scrollHeight || 0
  );

  const clientHeight = Math.max(
    window.innerHeight || 0,
    scroller?.clientHeight || 0,
    docEl.clientHeight || 0
  );

  const maxScroll = Math.max(scrollHeight - clientHeight, 0);
  const progress = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;

  return {
    scrollTop,
    maxScroll,
    progress,
  };
}
