import { NextResponse } from "next/server";
import { composeInquiryEmail, inquirySchema } from "@/lib/consulting-inquiry";
import { siteConfig } from "@/lib/site-config";

/**
 * Emails a consulting inquiry through Resend. Needs RESEND_API_KEY and
 * INQUIRY_FROM_EMAIL (a sender on a domain verified in Resend). Without them it
 * answers 503, and the form hands off to the visitor's own mail app instead.
 *
 * Inquiries are never logged: they can name a fund and what it is worried about.
 */

export const runtime = "nodejs";

const RESEND_URL = "https://api.resend.com/emails";
const UPSTREAM_TIMEOUT_MS = 10_000;

const reply = (body: Record<string, unknown>, status: number) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.INQUIRY_FROM_EMAIL?.trim();
  if (!apiKey || !from) return reply({ error: "not_configured" }, 503);

  const payload = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) return reply({ error: "invalid_inquiry" }, 422);

  // Honeypot: people never see this field, but a password manager might fill it,
  // so a hit is labelled rather than dropped. A lost lead costs more than spam.
  const { subject, body } = composeInquiryEmail(parsed.data);
  const flagged = payload.website ? "[possible spam] " : "";
  try {
    const upstream = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [siteConfig.email],
        reply_to: parsed.data.email,
        subject: flagged + subject,
        text: body,
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
    if (upstream.ok) return reply({ ok: true }, 200);
    console.error("[consulting] Resend refused the email:", upstream.status);
  } catch (error) {
    console.error("[consulting] could not reach Resend:", error instanceof Error ? error.name : "unknown error");
  }
  return reply({ error: "not_sent" }, 502);
}
