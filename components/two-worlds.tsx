import SectionShell, { SectionSubhead } from "@/components/section-shell";
import { tldrToolStarTotals } from "@/lib/content";
import { formatStarCount } from "@/lib/format-stars";

const worlds = [
  {
    name: "Finance",
    period: "2010 – 2024",
    color: "#0b4a43",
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
    color: "#1b3fd6",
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

/** The finance-to-AI career change on /about: two blocks of colour, then what carried over. */
export default function TwoWorlds() {
  return (
    <SectionShell
      id="two-worlds"
      eyebrow="Two Worlds, One Vision"
      title="From Wall Street to AI Infrastructure"
      kicker="A decade of analyzing complex systems and managing risk at hedge funds taught me how to see around corners. Now I apply those same frameworks to build AI infrastructure that scales."
    >
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        {worlds.map((world) => (
          <div
            key={world.name}
            className="dark rounded-2xl p-6 text-white sm:rounded-3xl sm:p-8"
            style={{ background: world.color }}
          >
            <p className="font-semibold text-white/85">{world.period}</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold leading-none tracking-[-0.035em] sm:text-5xl">
              {world.name}
            </h3>
            <ul className="mt-8 sm:mt-12">
              {world.items.map((item) => (
                <li key={item} className="border-t border-white/25 py-3 text-lg leading-snug">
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
        <blockquote className="text-pretty-pro font-display text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-slate-100 sm:text-5xl">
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
