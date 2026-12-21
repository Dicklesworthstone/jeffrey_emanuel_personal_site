"use client";

// Private implementation module for /offline route wrappers.
// This folder is intentionally non-routable in App Router.
import SectionShell from "@/components/section-shell";

export default function OfflinePage() {
  return (
    <SectionShell
      title="You are offline"
      kicker="It looks like you've lost your internet connection. Please check your network and try again."
      headingLevel={1}
      aside={
        <button type="button" onClick={() => window.location.reload()} className="btn-primary">
          Try Again
        </button>
      }
    />
  );
}
