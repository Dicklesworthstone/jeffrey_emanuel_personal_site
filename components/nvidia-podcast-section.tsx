"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import SectionShell from "@/components/section-shell";
import { cn, formatDate } from "@/lib/utils";
import { nvidiaStoryData } from "@/lib/content";

// =============================================================================
// SPOTIFY EMBED
// Lazy-loaded Spotify iframe for episodes with direct Spotify URLs
// =============================================================================

interface SpotifyEmbedProps {
  episodeId: string;
  /** Where to send the listener if the embed never loads */
  fallbackUrl: string;
  className?: string;
}

const EMBED_TIMEOUT_MS = 6000;

function SpotifyEmbed({ episodeId, fallbackUrl, className }: SpotifyEmbedProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  // The iframe is lazy-loaded, so only start the clock once it is near the viewport.
  const isNearViewport = useInView(wrapperRef, { once: true, margin: "200px" });
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const handleLoad = useCallback(() => setIsLoaded(true), []);
  const handleError = useCallback(() => setHasError(true), []);

  // iframes never fire `error` for HTTP failures or tracker blocking, so a
  // timeout is the only reliable way to notice that Spotify was blocked.
  useEffect(() => {
    if (!isNearViewport || isLoaded) return;
    const timer = window.setTimeout(() => setTimedOut(true), EMBED_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [isNearViewport, isLoaded]);

  const showFallback = hasError || (timedOut && !isLoaded);

  if (showFallback) {
    return (
      <div
        ref={wrapperRef}
        role="status"
        className={cn(
          "flex h-[152px] flex-col items-start justify-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-5",
          className
        )}
      >
        <span className="text-[0.9375rem] text-slate-400">
          The Spotify player didn&apos;t load (it may be blocked in your browser).
        </span>
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary btn-compact"
        >
          Listen on Spotify
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    // Same radius as Spotify's own player; the plain surface shows until it loads.
    <div
      ref={wrapperRef}
      className={cn("h-[152px] overflow-hidden rounded-xl", !isLoaded && "bg-slate-800", className)}
    >
      <iframe
        src={`https://open.spotify.com/embed/episode/${episodeId}?utm_source=generator&theme=0`}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          // Spotify's document is light-scheme; inheriting our dark one makes the
          // browser paint it on opaque white, which shows at the rounded corners.
          "transition-opacity duration-300 [color-scheme:light]",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        title="Spotify podcast player"
      />
    </div>
  );
}

// =============================================================================
// MAIN PODCAST SECTION
// =============================================================================

const linkClass = "link-brand mt-2 inline-flex min-h-11 items-center gap-1 text-[0.9375rem]";

/** Interviews about the essay, one ruled row each. */
export function NvidiaPodcastSection() {
  return (
    <SectionShell
      id="podcasts"
      eyebrow="Listen & Learn"
      title="Podcast Appearances"
      kicker="Deep dives into the analysis and its implications for AI infrastructure."
      layout="split"
    >
      <ul className="border-b border-slate-700">
        {nvidiaStoryData.podcasts.map((podcast) => {
          // Present only when the link is a direct Spotify episode URL
          const episodeId = podcast.spotifyUrl.match(/spotify\.com\/episode\/([a-zA-Z0-9]+)/)?.[1];
          return (
            <li
              key={podcast.id}
              className="grid gap-x-8 gap-y-1 border-t border-slate-700 py-6 sm:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <div className="flex flex-wrap gap-x-4 text-[0.9375rem] tabular-nums text-slate-400 sm:block sm:pt-0.5">
                <p className="font-semibold text-slate-200">{podcast.outlet}</p>
                {podcast.date && <p>{formatDate(podcast.date)}</p>}
                {podcast.duration && <p>{podcast.duration}</p>}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold leading-snug text-slate-100">{podcast.title}</h3>
                <p className="text-pretty-pro mt-1 leading-relaxed text-slate-400">{podcast.description}</p>
                {/* The player is always followed by a plain link */}
                {episodeId && (
                  <SpotifyEmbed episodeId={episodeId} fallbackUrl={podcast.spotifyUrl} className="mt-4" />
                )}
                <a href={podcast.spotifyUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {episodeId ? "Open this episode on Spotify" : "Listen Now"}
                  <span className="sr-only">
                    {episodeId ? " (opens in a new tab)" : `: ${podcast.outlet} (opens in a new tab)`}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}

export default NvidiaPodcastSection;
