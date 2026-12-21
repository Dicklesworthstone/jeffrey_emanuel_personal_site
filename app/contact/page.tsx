import Link from "next/link";
import CopyButton from "@/components/copy-button";
import NewsletterSignup from "@/components/newsletter-signup";
import SectionShell from "@/components/section-shell";
// Only siteConfig is needed: import from the small site-config module, not
// lib/content, so /contact doesn't ship the full content chunk (see lib/site-config.ts).
import { siteConfig } from "@/lib/site-config";

const SOCIAL_LINKS = [
  { href: siteConfig.social.x, label: "X / @doodlestein" },
  { href: siteConfig.social.github, label: "GitHub – Dicklesworthstone" },
  { href: siteConfig.social.linkedin, label: "LinkedIn – Jeffrey Emanuel" },
];

export default function ContactPage() {
  return (
    <SectionShell
      id="contact"
      layout="split"
      className="lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      title="Get in touch"
      kicker="For consulting, collaborations, or media, email is best. I read everything, though my response time depends on what I'm building that week."
      headingLevel={1}
    >
      <div className="border-t border-slate-700 pb-8 pt-6">
        <h2 className="text-[0.9375rem] text-slate-400">Email</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={`mailto:${siteConfig.email}`}
            data-cta="contact-email"
            className="inline-flex min-h-11 items-center break-all font-display text-2xl font-semibold tracking-tight text-slate-100 underline decoration-brand decoration-2 underline-offset-[6px] transition-colors hover:text-brand sm:text-3xl"
          >
            {siteConfig.email}
          </a>
          <CopyButton text={siteConfig.email} />
        </div>
        <p className="text-pretty-pro mt-5 leading-relaxed text-slate-300">
          When you reach out, a concise note with context is helpful: who you
          are, what you&apos;re working on, and how you think I might be useful.
          Bullet points are welcome.
        </p>
        <p className="mt-3 text-[0.9375rem] text-slate-400">
          Please avoid sending sensitive or confidential information in the
          first email.
        </p>
      </div>

      <div className="border-t border-slate-700 pb-8 pt-6">
        <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100">
          Hiring me for your fund or firm?
        </h2>
        <p className="text-pretty-pro mt-3 leading-relaxed text-slate-300">
          For funds and allocators, including a short description of mandate and
          current AI exposure makes the initial conversation much more
          productive. The consulting form asks for exactly that.
        </p>
        <Link href="/consulting#consulting-inquiry" data-cta="contact-consulting" className="btn-primary mt-5">
          Start a consulting inquiry
        </Link>
      </div>

      {/* Hidden until a real list exists: see siteConfig.features */}
      {siteConfig.features.newsletter && (
        <div className="border-t border-slate-700 pb-8 pt-6">
          <NewsletterSignup
            compact
            heading="Or just follow along"
            description="Get notified about new essays and tools."
            className="w-full"
          />
        </div>
      )}

      <h2 className="sr-only">Social</h2>
      <ul className="border-b border-slate-700">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.href} className="border-t border-slate-700">
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              className="flex min-h-14 items-center text-slate-200 decoration-brand underline-offset-4 hover:text-white hover:underline"
            >
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
