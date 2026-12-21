"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
// Only siteConfig is needed: import from the small site-config module, not
// lib/content, so /consulting doesn't ship the full content chunk (see lib/site-config.ts).
import { siteConfig } from "@/lib/site-config";
import { trackEvent } from "@/components/analytics";
import CopyButton from "@/components/copy-button";

/** Keeps the mailto: URL under the ~2,000-char limit of common mail clients. */
const MESSAGE_MAX_LENGTH = 1500;
const MESSAGE_MAX_LABEL = MESSAGE_MAX_LENGTH.toLocaleString("en-US");
/** The counter only appears once the limit is close enough to matter. */
const COUNTER_FROM = MESSAGE_MAX_LENGTH - 300;

const HELP_OPTIONS = [
  "Workflow and automation",
  "Market and risk analysis",
  "Staff enablement",
  "IC or board briefing",
  "Something else",
] as const;

const TIMELINE_OPTIONS = ["As soon as possible", "Within 1 month", "Within 3 months", "Within 6 months", "Flexible"] as const;

const BUDGET_OPTIONS = ["Under $10K", "$10K to $25K", "$25K to $50K", "$50K to $100K", "$100K+", "Flexible"] as const;

const formSchema = z.object({
  name: z.string().trim().min(1, "Please add your name"),
  email: z.string().trim().min(1, "Please add your email").email("That doesn't look like an email address"),
  company: z.string().trim(),
  role: z.string().trim(),
  help: z.array(z.enum(HELP_OPTIONS)),
  timeline: z.string(),
  budget: z.string(),
  message: z
    .string()
    .trim()
    .min(1, "Please say a little about what you need")
    .max(MESSAGE_MAX_LENGTH, `Please keep this under ${MESSAGE_MAX_LABEL} characters`),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: DefaultValues<FormValues> = {
  name: "",
  email: "",
  company: "",
  role: "",
  help: [],
  timeline: "",
  budget: "",
  message: "",
};

/** Subject and body for the mail app. Fields left blank are left out. */
function composeEmail(data: FormValues): { subject: string; body: string } {
  const details = [
    ["Name", data.name],
    ["Email", data.email],
    ["Firm", data.company],
    ["Role", data.role],
    ["Help with", data.help.join(", ")],
    ["Timeline", data.timeline],
    ["Budget", data.budget],
  ].flatMap(([label, value]) => (value ? [`${label}: ${value}`] : []));

  return {
    subject: `Consulting inquiry from ${data.name}${data.company ? ` at ${data.company}` : ""}`,
    body: `${data.message}\n\n${details.join("\n")}`,
  };
}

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

export default function ConsultingIntakeForm() {
  // What we asked the mail app to send, kept so the visitor can copy it if the
  // mailto: hand-off did nothing.
  const [composed, setComposed] = useState<{ subject: string; body: string } | null>(null);
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues, mode: "onTouched" });

  const messageLength = (useWatch({ control, name: "message" }) ?? "").length;

  useEffect(() => {
    if (composed) doneHeadingRef.current?.focus();
  }, [composed]);

  const onSubmit = (data: FormValues) => {
    const email = composeEmail(data);
    setComposed(email);
    // No personal details go to analytics, only that an inquiry was started.
    trackEvent("generate_lead", { method: "consulting_form" });
    // This page has no server-side send: the visitor's mail app delivers it.
    window.location.assign(
      `mailto:${siteConfig.email}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`
    );
  };

  if (composed) {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(siteConfig.email)}&su=${encodeURIComponent(composed.subject)}&body=${encodeURIComponent(composed.body)}`;
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
        <h3
          ref={doneHeadingRef}
          tabIndex={-1}
          className="font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100"
        >
          One step left: send the email
        </h3>
        <p className="text-pretty-pro mt-3 leading-relaxed text-slate-300">
          Your email app should have opened with the message below, ready to send.
          If it didn&apos;t, open it in Gmail, or copy it and send it to{" "}
          <a href={`mailto:${siteConfig.email}`} className="link-brand">
            {siteConfig.email}
          </a>
          .
        </p>

        <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950 p-4 sm:p-5">
          <p className="font-semibold text-slate-100">{composed.subject}</p>
          <p className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words text-[0.9375rem] leading-relaxed text-slate-300">
            {composed.body}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
            Open in Gmail
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <span className="inline-flex items-center gap-2.5 text-[0.9375rem] text-slate-400">
            <CopyButton text={`Subject: ${composed.subject}\n\n${composed.body}`} />
            Copy the message
          </span>
          <button
            type="button"
            onClick={() => setComposed(null)}
            className="link-brand min-h-11 text-[0.9375rem]"
          >
            Edit it
          </button>
          <button
            type="button"
            onClick={() => {
              reset(defaultValues);
              setComposed(null);
            }}
            className="link-brand min-h-11 text-[0.9375rem]"
          >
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
        <input id="company" type="text" autoComplete="organization" className={controlClass} {...register("company")} />
      </Field>

      <Field id="role" label="Role" optional>
        <input id="role" type="text" autoComplete="organization-title" className={controlClass} {...register("role")} />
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
        <button type="submit" className="btn-primary w-full sm:w-auto">
          Continue in your email app
        </button>
        <p className="text-pretty-pro mt-3 text-sm leading-relaxed text-slate-400">
          This opens a draft with everything filled in. Nothing is sent until you
          press send there.
        </p>
      </div>
    </form>
  );
}
