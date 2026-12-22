import Image from "next/image";
import ConsultingIntakeForm from "@/components/consulting-intake-form";
import CopyButton from "@/components/copy-button";
import SectionShell from "@/components/section-shell";
import { consultingOfferings, endorsements } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import headshot from "@/public/jeff_emanuel_headshot.webp";

const PROCESS = [
  {
    title: "Intro call",
    desc: "We talk through mandate, style, and what you are trying to accomplish over the next 6–18 months.",
  },
  {
    title: "Scope & proposal",
    desc: "I send a sharp, concrete proposal with clear deliverables and timeline.",
  },
  {
    title: "Deep work phase",
    desc: "Mix of calls, async memos, and hands-on buildout where appropriate.",
  },
  {
    title: "Delivery & follow-up",
    desc: "Final deliverables plus optional quarterly check-ins if the mandate benefits from ongoing updates.",
  },
];

const FUNDS = ["Balyasny", "Millennium", "Scoggin", "Tyndall"];

export default function ConsultingPage() {
  const quote = endorsements.find((e) => e.id === "willison-nvidia");

  return (
    <>
      <SectionShell
        id="consulting-hero"
        title="AI, workflows, and markets for people who live inside risk limits"
        kicker="I work with hedge funds, multi-manager platforms, PE firms, and large allocators who need to reason clearly about AI and compute."
        headingLevel={1}
        layout="split"
        className="lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        aside={
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#consulting-inquiry" data-cta="consulting-hero" className="btn-primary">
              Start a conversation
            </a>
            <a href={`mailto:${siteConfig.email}`} data-cta="consulting-hero-email" className="btn-secondary">
              {siteConfig.email}
            </a>
          </div>
        }
      >
        <div className="light band-hot rounded-3xl p-6 sm:p-8">
          {quote && (
            <figure>
              <blockquote className="text-pretty-pro font-display text-2xl font-bold leading-[1.2] tracking-[-0.02em]">
                <p>&ldquo;{quote.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-4 text-[0.9375rem] font-semibold">
                <a
                  href={quote.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-current/40 underline-offset-4 hover:decoration-current"
                >
                  {quote.author.name}, on my Nvidia essay
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </figcaption>
            </figure>
          )}
          <div className="mt-8 border-t-2 border-brand pt-5">
            <h2 className="text-[0.9375rem]">A decade on the buy side</h2>
            <p className="text-balance-pro mt-1 text-lg font-bold leading-snug">
              {FUNDS.join(", ")} and three other funds
            </p>
          </div>
        </div>
      </SectionShell>

      <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-8 px-4 py-8 sm:px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-8">
        <Image
          src={headshot}
          alt={`${siteConfig.name} in a grey jacket`}
          sizes="(min-width: 1280px) 500px, (min-width: 768px) 40vw, 100vw"
          className="aspect-[5/4] w-full rounded-3xl object-cover object-[50%_18%] md:aspect-square"
        />
        <div className="space-y-5 text-lg leading-relaxed text-slate-300 lg:text-xl lg:leading-relaxed">
          <p className="text-pretty-pro">
            Most AI conversations aimed at investors are either thinly disguised
            vendor pitches or abstract futurism. Useful work lives in the space
            between: understanding what models can do today, what is plausible in
            the next few years, and how that maps to positions, risk, and
            portfolio company strategy.
          </p>
          <p className="text-pretty-pro">
            I have sat on your side of the table. I know what it feels like when
            there are too many names, not enough time, and an IC that needs crisp
            answers by Friday. My consulting work is built around that reality.
          </p>
        </div>
      </div>

      <SectionShell id="consulting-modules" title="How I typically help funds">
        <ul className="border-b border-slate-700">
          {consultingOfferings.map((offering) => (
            <li
              key={offering.title}
              className="grid gap-x-16 gap-y-4 border-t border-slate-700 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <div>
                <h3 className="font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-100">
                  {offering.title}
                </h3>
                <p className="text-pretty-pro mt-2 leading-relaxed text-slate-400">{offering.summary}</p>
              </div>
              <ul className="space-y-2.5 text-slate-300">
                {offering.items.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <span className="mt-[0.8em] h-px w-3 shrink-0 bg-brand" aria-hidden="true" />
                    <span className="text-pretty-pro">{item}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell id="consulting-process" title="What an engagement looks like">
        <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] sm:block">
              <span
                className="row-span-2 font-display text-6xl font-extrabold leading-[0.85] tracking-[-0.04em] sm:text-8xl"
                style={{ color: `var(--spectrum-${index + 1})` }}
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <h3 className="text-xl font-bold leading-tight text-slate-100 sm:mt-5">{step.title}</h3>
              <p className="text-pretty-pro col-start-2 mt-1.5 leading-relaxed text-slate-400">{step.desc}</p>
            </li>
          ))}
        </ol>
      </SectionShell>

      <SectionShell
        id="consulting-inquiry"
        layout="split"
        title="Start a conversation"
        kicker="Tell me about your fund and what you're trying to accomplish. I'll get back to you within a few days."
        aside={
          <div className="text-[0.9375rem] leading-relaxed text-slate-400">
            <p className="text-pretty-pro">
              Prefer to write directly? A short note works: some context about your
              fund, your current AI exposure, and where you feel most uncertain.
            </p>
            <p className="mt-3 flex items-center gap-3">
              <a
                href={`mailto:${siteConfig.email}`}
                data-cta="consulting-form-email"
                className="link-brand inline-flex min-h-11 items-center text-base font-semibold"
              >
                {siteConfig.email}
              </a>
              <CopyButton text={siteConfig.email} />
            </p>
          </div>
        }
      >
        {/* Decided at build time: adding the keys in Vercel takes effect on the next deploy. */}
        <ConsultingIntakeForm sendsDirectly={Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_FROM_EMAIL)} />
      </SectionShell>
    </>
  );
}
