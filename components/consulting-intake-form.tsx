"use client";

import { useEffect, useRef, useState, type BaseSyntheticEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import {
  BUDGET_OPTIONS,
  HELP_OPTIONS,
  MESSAGE_MAX_LABEL,
  MESSAGE_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
  TIMELINE_OPTIONS,
  composeInquiryEmail,
  inquirySchema,
  type Inquiry,
} from "@/lib/consulting-inquiry";
// Only siteConfig is needed: import from the small site-config module, not
// lib/content, so /consulting doesn't ship the full content chunk (see lib/site-config.ts).
import { siteConfig } from "@/lib/site-config";
import { trackEvent } from "@/components/analytics";
import CopyButton from "@/components/copy-button";

/** The counter only appears once the limit is close enough to matter. */
const COUNTER_FROM = MESSAGE_MAX_LENGTH - 300;

const defaultValues: DefaultValues<Inquiry> = {
  name: "",
  email: "",
  company: "",
  role: "",
  help: [],
  timeline: "",
  budget: "",
  message: "",
};

/**
 * What the visitor sees after submitting. "draft" is an email they still have to
 * send themselves, either because this deployment has no mail key (`handedOff`)
 * or because sending it from here just failed.
 */
type Outcome =
  | { kind: "sent"; replyTo: string }
  | { kind: "draft"; handedOff: boolean; subject: string; body: string };

/** Longer than the server's own 10 s limit, so only a dead connection gets here. */
const SEND_TIMEOUT_MS = 20_000;

/** True only once the server confirms that the email went out. */
async function sendInquiry(inquiry: Inquiry, website: string): Promise<boolean> {
  try {
    const response = await fetch("/api/consulting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...inquiry, website }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

const mailtoUrl = ({ subject, body }: { subject: string; body: string }) =>
  `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

const outcomeHeadingClass = "font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100";

// 16px text: anything smaller makes iOS Safari zoom the page on focus.
const controlClass =
  "w-full rounded-lg border border-slate-600 bg-slate-950 px-3.5 py-2.5 text-base text-slate-100 placeholder:text-slate-500 transition-colors hover:border-slate-500 aria-invalid:border-rose-400 light:aria-invalid:border-rose-600";

function Field({
  id,
  label,
  optional = false,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium text-slate-200">
        {label}
        {optional && <span className="font-normal text-slate-500"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[0.9375rem] text-rose-300 light:text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * With `sendsDirectly` the server emails the inquiry. Without it, or if that
 * fails, the visitor gets the finished message to send from their own mail app,
 * so an inquiry is never lost.
 */
export default function ConsultingIntakeForm({ sendsDirectly }: { sendsDirectly: boolean }) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<Inquiry>({ resolver: zodResolver(inquirySchema), defaultValues, mode: "onTouched" });

  const messageLength = (useWatch({ control, name: "message" }) ?? "").length;

  // The form and its outcome replace each other, which would drop keyboard
  // focus: move it to the outcome's heading, and back to the form afterwards.
  const hadOutcome = useRef(false);
  useEffect(() => {
    if (outcome) doneHeadingRef.current?.focus();
    else if (hadOutcome.current) setFocus("name");
    hadOutcome.current = outcome !== null;
  }, [outcome, setFocus]);

  const onSubmit = async (inquiry: Inquiry, event?: BaseSyntheticEvent) => {
    if (sendsDirectly) {
      const website = new FormData(event?.target).get("website");
      const sent = await sendInquiry(inquiry, String(website ?? ""));
      if (sent) {
        // No personal details go to analytics, only that an inquiry arrived.
        trackEvent("generate_lead", { method: "consulting_form" });
        setOutcome({ kind: "sent", replyTo: inquiry.email });
        return;
      }
    }

    const email = composeInquiryEmail(inquiry);
    setOutcome({ kind: "draft", handedOff: !sendsDirectly, ...email });
    if (sendsDirectly) return;
    trackEvent("generate_lead", { method: "consulting_form_draft" });
    window.location.assign(mailtoUrl(email));
  };

  const startOver = () => {
    reset(defaultValues);
    setOutcome(null);
  };

  if (outcome?.kind === "sent") {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
        <h3 ref={doneHeadingRef} tabIndex={-1} className={outcomeHeadingClass}>
          Your message is on its way
        </h3>
        <p className="text-pretty-pro mt-3 leading-relaxed text-slate-300">
          I&apos;ll reply to <span className="font-semibold text-slate-100">{outcome.replyTo}</span> within a few days.
        </p>
        <button type="button" onClick={startOver} className="link-brand mt-4 min-h-11 text-[0.9375rem]">
          Send another
        </button>
      </div>
    );
  }

  if (outcome) {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(siteConfig.email)}&su=${encodeURIComponent(outcome.subject)}&body=${encodeURIComponent(outcome.body)}`;
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
        <h3 ref={doneHeadingRef} tabIndex={-1} className={outcomeHeadingClass}>
          {outcome.handedOff ? "One step left: send the email" : "That didn't send. Your message is safe here."}
        </h3>
        <p className="text-pretty-pro mt-3 leading-relaxed text-slate-300">
          {outcome.handedOff
            ? "Your email app should have opened with the message below, ready to send. If it didn't, open it in Gmail, or copy it and send it to "
            : "Something went wrong on my end. Please open it in Gmail or your email app, or copy it and send it to "}
          <span className="font-semibold text-slate-100">{siteConfig.email}</span>.
        </p>

        <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950 p-4 sm:p-5">
          <p className="font-semibold text-slate-100">{outcome.subject}</p>
          <p className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words text-[0.9375rem] leading-relaxed text-slate-300">
            {outcome.body}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {/* Buttons, not links: these URLs hold the whole message, and Google
              Analytics records the address of every outbound link clicked. */}
          <button
            type="button"
            onClick={() => window.open(gmailUrl, "_blank", "noopener,noreferrer")}
            className="btn-primary"
          >
            Open in Gmail
            <span className="sr-only"> (opens in a new tab)</span>
          </button>
          <button
            type="button"
            onClick={() => window.location.assign(mailtoUrl(outcome))}
            className="btn-secondary"
          >
            Open in my email app
          </button>
          <span className="inline-flex items-center gap-2.5 text-[0.9375rem] text-slate-400">
            <CopyButton text={`Subject: ${outcome.subject}\n\n${outcome.body}`} />
            Copy the message
          </span>
          <button
            type="button"
            onClick={() => setOutcome(null)}
            className="link-brand min-h-11 text-[0.9375rem]"
          >
            {outcome.handedOff ? "Edit it" : "Go back and try again"}
          </button>
          <button type="button" onClick={startOver} className="link-brand min-h-11 text-[0.9375rem]">
            Start over
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      // zod owns validation (inline, per field); native bubbles would show a
      // second, differently worded message for the same field.
      noValidate
      className="grid gap-x-5 gap-y-6 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:grid-cols-2 sm:p-8"
    >
      <Field id="name" label="Name" error={errors.name?.message}>
        <input
          id="name"
          type="text"
          autoComplete="name"
          aria-required="true"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={controlClass}
          {...register("name")}
        />
      </Field>

      <Field id="email" label="Work email" error={errors.email?.message}>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-required="true"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={controlClass}
          {...register("email")}
        />
      </Field>

      <Field id="company" label="Firm" optional>
        <input
          id="company"
          type="text"
          autoComplete="organization"
          maxLength={SHORT_TEXT_MAX_LENGTH}
          className={controlClass}
          {...register("company")}
        />
      </Field>

      <Field id="role" label="Role" optional>
        <input
          id="role"
          type="text"
          autoComplete="organization-title"
          maxLength={SHORT_TEXT_MAX_LENGTH}
          className={controlClass}
          {...register("role")}
        />
      </Field>

      <Field
        id="message"
        label="What are you trying to accomplish?"
        error={errors.message?.message}
        className="sm:col-span-2"
      >
        <textarea
          id="message"
          rows={5}
          maxLength={MESSAGE_MAX_LENGTH}
          aria-required="true"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={cn("message-hint", errors.message && "message-error")}
          className={cn(controlClass, "resize-y")}
          {...register("message")}
        />
        <p id="message-hint" className="mt-1.5 flex justify-between gap-4 text-sm text-slate-400">
          <span>Your current AI exposure and what success would look like. Leave out anything confidential.</span>
          {messageLength >= COUNTER_FROM && (
            <span className="shrink-0 tabular-nums">
              {messageLength.toLocaleString("en-US")} / {MESSAGE_MAX_LABEL}
            </span>
          )}
        </p>
      </Field>

      <fieldset className="min-w-0 sm:col-span-2">
        <legend className="mb-2 font-medium text-slate-200">
          Where could I help? <span className="font-normal text-slate-500">(optional, choose any)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {HELP_OPTIONS.map((option) => (
            <label key={option} className="cursor-pointer">
              <input type="checkbox" value={option} className="peer sr-only" {...register("help")} />
              <span className="inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-3.5 text-[0.9375rem] text-slate-300 transition-colors hover:border-slate-500 peer-checked:border-brand peer-checked:bg-brand peer-checked:font-medium peer-checked:text-on-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-strong">
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {(
        [
          { id: "timeline", label: "Timeline", options: TIMELINE_OPTIONS },
          { id: "budget", label: "Budget", options: BUDGET_OPTIONS },
        ] as const
      ).map(({ id, label, options }) => (
        <Field key={id} id={id} label={label} optional>
          <div className="relative">
            <select id={id} className={cn(controlClass, "appearance-none pr-10")} {...register(id)}>
              <option value="">Not sure yet</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </Field>
      ))}

      <div className="sm:col-span-2">
        {/* Spam trap: hidden from people and assistive tech, filled in by bots. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:cursor-wait sm:w-auto">
          {!sendsDirectly ? "Continue in your email app" : isSubmitting ? "Sending…" : "Send inquiry"}
        </button>
        <p className="text-pretty-pro mt-3 text-sm leading-relaxed text-slate-400">
          {sendsDirectly
            ? "This goes straight to my inbox. Your details are only used to reply to you."
            : "This opens a draft with everything filled in. Nothing is sent until you press send there."}
        </p>
      </div>
    </form>
  );
}
