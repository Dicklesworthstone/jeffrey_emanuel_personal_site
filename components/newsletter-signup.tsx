"use client";

import { useState, useCallback, useRef, useId } from "react";
import { Check, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
// Only siteConfig is needed: import from the small site-config module, not
// lib/content, so routes using this form don't ship the full content chunk.
import { siteConfig } from "@/lib/site-config";

// =============================================================================
// TYPES
// =============================================================================

type SubmitStatus = "idle" | "submitting" | "success" | "error";

/**
 * Map the subscribe endpoint's HTTP status to copy that names the problem
 * and, where possible, what to do next. 404 is the "list does not exist /
 * newsletter not set up" case, so it points at the direct-email fallback.
 */
function describeSubscribeFailure(status: number): { message: string; suggestEmail: boolean } {
  if (status === 404 || status === 503) {
    return { message: "Newsletter signup isn't available yet — email me instead.", suggestEmail: true };
  }
  if (status === 400 || status === 422) {
    return { message: "That email address doesn't look right. Check it and try again.", suggestEmail: false };
  }
  if (status === 409) {
    return { message: "That address is already subscribed.", suggestEmail: false };
  }
  if (status === 429) {
    return { message: "Too many attempts. Wait a minute and try again.", suggestEmail: false };
  }
  if (status >= 500) {
    return { message: "The newsletter service is having trouble. Try again in a few minutes, or email me.", suggestEmail: true };
  }
  return { message: "Signup didn't go through. Try again, or email me directly.", suggestEmail: true };
}

const NETWORK_FAILURE = {
  message: "Couldn't reach the newsletter service. Check your connection and try again, or email me directly.",
  suggestEmail: true,
};

/** Longer than the 10 seconds app/api/newsletter/route.ts gives Buttondown, so its own answer arrives first. */
const SIGNUP_TIMEOUT_MS = 20_000;

interface NewsletterSignupProps {
  /** Optional CSS class name */
  className?: string;
  /** Heading text */
  heading?: string;
  /** Description text */
  description?: string;
  /** Compact mode for smaller placements */
  compact?: boolean;
}

// =============================================================================
// NEWSLETTER SIGNUP COMPONENT
// =============================================================================

export function NewsletterSignup({
  className,
  heading = "Stay in the loop",
  description = "Get notified about new essays, projects, and tools. No spam, just signal.",
  compact = false,
}: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errorSuggestsEmail, setErrorSuggestsEmail] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { lightTap, mediumTap } = useHapticFeedback();
  const isSubmittingRef = useRef(false);
  const inputId = useId();
  const errorId = useId();
  // The success state stays put: it is the confirmation and should not
  // vanish before a slower reader has finished it.

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (isSubmittingRef.current || status === "submitting") return;

      // Basic validation
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus("error");
        setErrorMessage("Please enter a valid email address");
        setErrorSuggestsEmail(false);
        lightTap();
        return;
      }

      isSubmittingRef.current = true;
      setStatus("submitting");
      mediumTap();

      try {
        // Same-origin proxy (app/api/newsletter/route.ts). Buttondown's embed
        // endpoint never answers XHR with CORS headers, so posting to it
        // directly rejected every time — even successful subscriptions.
        const response = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
          signal: AbortSignal.timeout(SIGNUP_TIMEOUT_MS),
        });

        if (response.ok) {
          setStatus("success");
          mediumTap();
        } else {
          const failure = describeSubscribeFailure(response.status);
          setStatus("error");
          setErrorMessage(failure.message);
          setErrorSuggestsEmail(failure.suggestEmail);
          lightTap();
        }
      } catch {
        // No answer: offline, or the server took too long
        setStatus("error");
        setErrorMessage(NETWORK_FAILURE.message);
        setErrorSuggestsEmail(NETWORK_FAILURE.suggestEmail);
        lightTap();
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [email, status, lightTap, mediumTap]
  );

  if (compact) {
    return (
      <div className={cn("relative", className)}>
        <div>
          <p className="font-semibold text-slate-100">{heading}</p>
          <p className="mb-3 mt-1 text-[0.9375rem] text-slate-400">{description}</p>

          {status === "success" ? (
            <div role="status" className="flex items-center gap-2 text-brand">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Almost done! Check your inbox to confirm.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2" aria-busy={status === "submitting"}>
              <label htmlFor={inputId} className="sr-only">
                Email address
              </label>
              <input
                id={inputId}
                ref={inputRef}
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") {
                    setStatus("idle");
                    setErrorMessage("");
                  }
                }}
                placeholder="your@email.com"
                autoComplete="email"
                inputMode="email"
                disabled={status === "submitting"}
                aria-describedby={status === "error" ? errorId : undefined}
                className={cn(
                  "min-h-11 min-w-0 flex-1 rounded-lg border bg-slate-950 px-3.5 py-2 text-base text-slate-100 transition-colors placeholder:text-slate-500",
                  status === "error" ? "border-red-500" : "border-slate-600"
                )}
              />
              <button
                type="submit"
                disabled={status === "submitting"}
                aria-label="Subscribe"
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
              </button>
            </form>
          )}

          {status === "error" && errorMessage && (
            <p id={errorId} role="alert" className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-red-400 light:text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
              {errorSuggestsEmail && (
                <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
                  {siteConfig.email}
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-10", className)}>
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            {heading}
          </h2>
          <p className="text-pretty-pro mt-2 max-w-md leading-relaxed text-slate-400">{description}</p>
        </div>

        <div>
          {/* Form or success state */}
          {status === "success" ? (
            <p role="status" className="flex items-center gap-2.5 font-semibold text-brand">
              <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
              You&apos;re on the list! Check your inbox to confirm.
            </p>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
              aria-busy={status === "submitting"}
            >
              <div className="relative flex-1">
                <label htmlFor={inputId} className="sr-only">
                  Email address
                </label>
                <input
                  id={inputId}
                  ref={inputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") {
                      setStatus("idle");
                      setErrorMessage("");
                    }
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  disabled={status === "submitting"}
                  aria-describedby={status === "error" ? errorId : undefined}
                  className={cn(
                    "min-h-12 w-full rounded-lg border bg-slate-950 px-3.5 text-base text-slate-100 transition-colors placeholder:text-slate-500",
                    status === "error" ? "border-red-500" : "border-slate-600"
                  )}
                />
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          )}

          {/* Error message */}
          {status === "error" && errorMessage && (
            <p
              id={errorId}
              role="alert"
              className="mt-3 flex flex-wrap items-center gap-2 text-[0.9375rem] text-red-400 light:text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
              {errorSuggestsEmail && (
                <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
                  {siteConfig.email}
                </a>
              )}
            </p>
          )}

          <p className="mt-3 text-sm text-slate-500">
            Unsubscribe anytime. No spam, ever.
          </p>
        </div>
      </div>
    </div>
  );
}

export default NewsletterSignup;
