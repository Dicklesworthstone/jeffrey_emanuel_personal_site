import SectionShell, { SectionSubhead } from "@/components/section-shell";
import { tldrToolStarTotals } from "@/lib/content";
import { formatStarCount } from "@/lib/format-stars";

const worlds = [
  {
    name: "Finance",
    period: "2010 – 2024",
    items: [
      "Long/short equity analyst",
      "Principal investor at multi-strat fund",
      "Cross-sector fundamental analysis",
      "Risk-adjusted position sizing",
    ],
  },
  {
    name: "AI Infrastructure",
    period: "2024 – Present",
    items: [
      "Multi-agent orchestration systems",
      // Derived from lib/data/tldr-tool-stars.json so it can't drift from /tldr
      `${formatStarCount(tldrToolStarTotals.all)}+ GitHub stars across the flywheel tools`,
      "Context management & memory",
      "Flywheel effect in AI tooling",
    ],
  },
];

const skillTransfers = [
  {
    finance: "Complex System Analysis",
    ai: "Model Architecture Design",
    insight: "Understanding how interconnected systems behave under stress",
  },
  {
    finance: "Risk-Adjusted Positioning",
    ai: "Robustness Engineering",
    insight: "Building systems that fail gracefully and recover quickly",
  },
  {
    finance: "Multi-Sector Due Diligence",
    ai: "Cross-Domain Integration",
    insight: "Connecting disparate tools into cohesive workflows",
  },
  {
    finance: "Quantitative Modeling",
    ai: "Agent Orchestration",
    insight: "Optimizing multi-agent collaboration patterns",
  },
];

/** The finance-to-AI career change on /about: two ruled columns, then what carried over. */
export default function TwoWorlds() {
  return (
    <SectionShell
      id="two-worlds"
      eyebrow="Two Worlds, One Vision"
      title="From Wall Street to AI Infrastructure"
      kicker="A decade of analyzing complex systems and managing risk at hedge funds taught me how to see around corners. Now I apply those same frameworks to build AI infrastructure that scales."
    >
      <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
        {worlds.map((world) => (
          <div key={world.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 pb-4">
              <SectionSubhead as="h3">{world.name}</SectionSubhead>
              <p className="text-[0.9375rem] tabular-nums text-slate-400">{world.period}</p>
            </div>
            <ul className="border-b border-slate-700">
              {world.items.map((item) => (
                <li key={item} className="border-t border-slate-700 py-3.5 text-slate-300">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-14 md:mt-20">
        <SectionSubhead as="h3">Skills That Transfer</SectionSubhead>
        <p className="mt-2 max-w-2xl leading-relaxed text-slate-400">
          The same mental models that predict market behavior help architect reliable systems
        </p>
        <ul className="mt-6 border-b border-slate-700">
          {skillTransfers.map((skill) => (
            <li
              key={skill.finance}
              className="grid gap-x-12 gap-y-1 border-t border-slate-700 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
            >
              <p className="font-semibold leading-snug text-slate-100">
                {skill.finance} <span className="font-normal text-slate-500">became</span> {skill.ai}
              </p>
              <p className="leading-snug text-slate-400">{skill.insight}</p>
            </li>
          ))}
        </ul>
      </div>

      <figure className="mt-14 max-w-4xl md:mt-20">
        <blockquote className="text-pretty-pro font-display text-2xl leading-tight tracking-tight text-slate-100 sm:text-3xl">
          <p>
            &ldquo;Take complicated systems, understand them at a mechanistic level, then build things that make that
            understanding actionable for others.&rdquo;
          </p>
        </blockquote>
        <figcaption className="mt-3 text-[0.9375rem] text-slate-400">The Through Line</figcaption>
      </figure>
    </SectionShell>
  );
}
