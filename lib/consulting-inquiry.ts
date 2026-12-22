import { z } from "zod";

// Shared by the form (components/consulting-intake-form.tsx) and the endpoint
// that emails it (app/api/consulting/route.ts), so both agree on what is valid.

export const SHORT_TEXT_MAX_LENGTH = 200;
/** Short enough for the email-app and Gmail links to carry the whole message. */
export const MESSAGE_MAX_LENGTH = 1500;
export const MESSAGE_MAX_LABEL = MESSAGE_MAX_LENGTH.toLocaleString("en-US");

export const HELP_OPTIONS = [
  "Workflow and automation",
  "Market and risk analysis",
  "Staff enablement",
  "IC or board briefing",
  "Something else",
] as const;

export const TIMELINE_OPTIONS = [
  "As soon as possible",
  "Within 1 month",
  "Within 3 months",
  "Within 6 months",
  "Flexible",
] as const;

export const BUDGET_OPTIONS = [
  "Under $10K",
  "$10K to $25K",
  "$25K to $50K",
  "$50K to $100K",
  "$100K+",
  "Flexible",
] as const;

const shortText = z
  .string()
  .trim()
  .max(SHORT_TEXT_MAX_LENGTH, `Please keep this under ${SHORT_TEXT_MAX_LENGTH} characters`);

export const inquirySchema = z.object({
  name: shortText.min(1, "Please add your name"),
  email: shortText.min(1, "Please add your email").email("That doesn't look like an email address"),
  company: shortText,
  role: shortText,
  help: z.array(z.enum(HELP_OPTIONS)),
  timeline: z.enum(["", ...TIMELINE_OPTIONS]),
  budget: z.enum(["", ...BUDGET_OPTIONS]),
  message: z
    .string()
    .trim()
    .min(1, "Please say a little about what you need")
    .max(MESSAGE_MAX_LENGTH, `Please keep this under ${MESSAGE_MAX_LABEL} characters`),
});

export type Inquiry = z.infer<typeof inquirySchema>;

/** Subject and body of the email. Fields left blank are left out. */
export function composeInquiryEmail(inquiry: Inquiry): { subject: string; body: string } {
  const details = [
    ["Name", inquiry.name],
    ["Email", inquiry.email],
    ["Firm", inquiry.company],
    ["Role", inquiry.role],
    ["Help with", inquiry.help.join(", ")],
    ["Timeline", inquiry.timeline],
    ["Budget", inquiry.budget],
  ].flatMap(([label, value]) => (value ? [`${label}: ${value}`] : []));

  return {
    subject: `Consulting inquiry from ${inquiry.name}${inquiry.company ? ` at ${inquiry.company}` : ""}`,
    body: `${inquiry.message}\n\n${details.join("\n")}`,
  };
}
