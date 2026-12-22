"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { GITHUB_USERNAME } from "@/lib/constants";
// The small site-config module, not lib/content, so this widget doesn't pin
// the full content chunk onto its routes.
import { siteConfig } from "@/lib/site-config";

const VISIBLE_EVENTS = 6;

interface GitHubEvent {
  id: string;
  type: string;
  repo?: { name: string };
  created_at: string;
  payload: {
    commits?: Array<{ message: string }>;
    action?: string;
    ref_type?: string;
    ref?: string;
  };
}

interface HeartbeatEvent {
  id: string;
  repo: string;
  message: string;
  timestamp: Date;
}

/** One line per event, or null for the event types that aren't worth a row. */
function describeEvent({ type, payload }: GitHubEvent): string | null {
  switch (type) {
    case "PushEvent": {
      const commit = payload.commits?.at(-1)?.message.split("\n")[0];
      // GitHub no longer sends commit messages here, so the branch usually has to do.
      return commit || (payload.ref ? `Pushed to ${payload.ref.replace(/^refs\/(heads|tags)\//, "")}` : "Pushed code");
    }
    case "PullRequestEvent":
      return payload.action ? `PR ${payload.action}` : "PR activity";
    case "WatchEvent":
      return "Repo starred";
    case "ForkEvent":
      return "Repo forked";
    case "CreateEvent":
      // A new repository has no ref; otherwise it's a branch or a release tag.
      if (!payload.ref) return "Created repo";
      return payload.ref_type === "tag" ? `Tagged ${payload.ref}` : `Created ${payload.ref}`;
    default:
      return null;
  }
}

function parseEvents(raw: GitHubEvent[]): HeartbeatEvent[] {
  return raw.flatMap((event) => {
    const message = describeEvent(event);
    if (!message) return [];
    return {
      id: event.id,
      repo: (event.repo?.name ?? "unknown/repo").replace(`${GITHUB_USERNAME}/`, ""),
      message,
      timestamp: new Date(event.created_at),
    };
  });
}

/** Ten pushes to one repo are one row, dated by the latest. */
function latestDistinct(events: HeartbeatEvent[]): HeartbeatEvent[] {
  const seen = new Set<string>();
  return [...events]
    // GitHub doesn't always send them newest first.
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .filter(({ repo, message }) => {
      const key = `${repo} ${message}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, VISIBLE_EVENTS);
}

const SHORT_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function formatRelativeTime(date: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / (60 * 24))}d ago`;
  return SHORT_DATE.format(date);
}

/** The time zone here is the visitor's: "today" should mean their today. */
const isSameLocalDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

const linkClass = "link-brand inline-flex min-h-11 items-center";

export default function GitHubHeartbeat() {
  const [events, setEvents] = useState<HeartbeatEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  // Bumped to re-run the fetch effect: once automatically after a 429 (honouring
  // Retry-After), and on demand from the "Try again" button in the error state.
  const [fetchAttempt, setFetchAttempt] = useState(0);
  const autoRetriedRef = useRef(false);
  // Null until mounted, so relative times never mismatch the server markup.
  const [now, setNow] = useState<Date | null>(null);
  // The feed sits at the end of a long page: only ask GitHub's rate-limited API
  // for it once the visitor is about to reach it.
  const { ref, isIntersecting: isNear } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0,
    rootMargin: "800px",
  });

  const retryFetch = useCallback(() => {
    setStatus("loading");
    setFetchAttempt((attempt) => attempt + 1);
  }, []);

  // Non-OK responses are handled quietly (no throw, no console noise): the feed
  // degrades to a labelled "unavailable" state instead.
  useEffect(() => {
    if (!isNear) return;
    const controller = new AbortController();
    let retryTimeout: number | undefined;

    async function fetchEvents() {
      try {
        const response = await fetch("/api/github-heartbeat", {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) {
          setStatus("error");
          // Rate limited: one automatic retry after Retry-After (capped).
          if (response.status === 429 && !autoRetriedRef.current) {
            autoRetriedRef.current = true;
            const retryAfter = Number(response.headers.get("retry-after"));
            const seconds = retryAfter > 0 ? Math.min(retryAfter, 120) : 30;
            retryTimeout = window.setTimeout(retryFetch, seconds * 1000);
          }
          return;
        }

        const data = (await response.json()) as { events?: GitHubEvent[]; fetchedAt?: string };
        if (!Array.isArray(data.events)) {
          setStatus("error");
          return;
        }

        const fetched = Date.parse(data.fetchedAt ?? "");
        setEvents(parseEvents(data.events));
        setFetchedAt(Number.isFinite(fetched) ? new Date(fetched) : new Date());
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    fetchEvents();
    return () => {
      controller.abort();
      window.clearTimeout(retryTimeout);
    };
  }, [isNear, fetchAttempt, retryFetch]);

  // Start the clock after hydration, refresh the relative times once a minute,
  // and pause while the tab is hidden.
  useEffect(() => {
    let interval: number | undefined;
    const sync = () => {
      window.clearInterval(interval);
      if (document.hidden) return;
      setNow(new Date());
      interval = window.setInterval(() => setNow(new Date()), 60_000);
    };
    const first = window.setTimeout(sync, 0);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const ready = status === "ready" && now !== null;
  const today = now ? events.filter((event) => isSameLocalDay(event.timestamp, now)).length : 0;
  // GitHub returns at most 30 events; when all of them are from today the count is a floor.
  const todayLabel = `${today}${today === events.length ? "+" : ""} today`;
  const rows = latestDistinct(events);

  return (
    // Reserves the height of a full feed so its arrival doesn't move the footer.
    <div ref={ref} className="min-h-[29rem]" aria-busy={status === "loading"}>
      <p className="flex flex-wrap justify-between gap-x-6 text-sm tabular-nums text-slate-500">
        <span role="status" aria-live="polite">
          {status === "loading" && "Loading recent events"}
          {status === "error" && "Feed unavailable"}
          {ready && fetchedAt && (
            <>
              Updated <time dateTime={fetchedAt.toISOString()}>{formatRelativeTime(fetchedAt, now)}</time>
            </>
          )}
        </span>
        {ready && today > 0 && <span>{todayLabel}</span>}
      </p>

      {ready && rows.length > 0 && (
        <ul className="mt-3 border-b border-slate-700">
          {rows.map((event) => (
            <li
              key={event.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 border-t border-slate-700 py-3"
            >
              <span className="truncate font-semibold text-slate-100">{event.repo}</span>
              <time dateTime={event.timestamp.toISOString()} className="text-sm tabular-nums text-slate-500">
                {formatRelativeTime(event.timestamp, now)}
              </time>
              <span className="truncate text-[0.9375rem] text-slate-400">{event.message}</span>
            </li>
          ))}
        </ul>
      )}

      {ready && rows.length === 0 && <p className="mt-6 text-slate-400">No recent public activity</p>}

      {status === "error" && (
        <div className="mt-6 text-slate-400" role="alert">
          <p>Activity feed unavailable</p>
          <button type="button" onClick={retryFetch} className={linkClass}>
            Try again
          </button>
        </div>
      )}

      <a href={siteConfig.social.github} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-4`}>
        See activity on GitHub
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
