"use client";

import { useEffect, useState } from "react";

export default function ServiceWorkerRegistration() {
  // sw.js calls skipWaiting() in install and clients.claim() in activate, so a
  // freshly installed worker already controls this page without a reload. That
  // controller swap does not re-fetch the already-loaded JS/CSS chunks, so the
  // page can keep running old chunks against a cache the new worker has just
  // rebuilt (activate() deletes every cache from a previous CACHE_VERSION). The
  // toast lets the visitor opt into a reload; we deliberately never auto-reload
  // on `controllerchange` because that would yank the page out from under them.
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      const registerServiceWorker = () => {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .then((registration) => {
            // Check for updates
            registration.addEventListener("updatefound", () => {
              const newWorker = registration.installing;
              // On a first visit there is no older version, so nothing to
              // announce. Asked here and not once the worker is installed: by
              // then it may have claimed this page and look like the older one.
              const replacesOlder = registration.active !== null;
              if (newWorker && replacesOlder) {
                newWorker.addEventListener("statechange", () => {
                  if (newWorker.state === "installed") {
                    // The chunks in memory may predate this build.
                    setUpdateReady(true);
                  }
                });
              }
            });
          })
          .catch(() => {
            // Silently fail if SW registration fails (e.g. Firefox private mode)
          });
      };

      // Register immediately if the page already loaded
      if (document.readyState === "complete") {
        registerServiceWorker();
      } else {
        // Register service worker after page load
        window.addEventListener("load", registerServiceWorker);
      }

      return () => window.removeEventListener("load", registerServiceWorker);
    }
    return;
  }, []);

  if (!updateReady) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-[80] mx-auto flex w-fit items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 shadow-lg"
    >
      <span>A newer version of this site is ready.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-11 rounded-lg px-3 font-semibold text-brand transition-colors hover:text-brand-strong"
      >
        Refresh
      </button>
      <button
        type="button"
        onClick={() => setUpdateReady(false)}
        className="min-h-11 rounded-lg px-3 text-slate-400 transition-colors hover:text-slate-200"
      >
        Later
      </button>
    </div>
  );
}
