import { ArrowUpRight } from "lucide-react";
import SectionShell from "@/components/section-shell";
import { nvidiaStoryData } from "@/lib/content";

/** Ten days in January 2025 as ruled, dated rows. */
export function NvidiaStoryTimeline() {
  return (
    <SectionShell
      id="timeline"
      title="The Timeline"
      kicker="From essay publication to historic market impact — the sequence of events that made financial history."
      layout="split"
      aside={
        <p className="text-pretty-pro border-t border-slate-700 pt-6 leading-relaxed text-slate-400">
          <strong className="font-semibold text-slate-100">Why the timing matters: </strong>
          {nvidiaStoryData.narrativeInsight}
        </p>
      }
    >
      <ol className="border-b border-slate-700">
        {nvidiaStoryData.timeline.map((event) => (
          <li
            key={event.id}
            className="grid gap-x-8 gap-y-1 border-t border-slate-700 py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <p className="text-[0.9375rem] tabular-nums text-slate-400 sm:pt-0.5">
              <time dateTime={event.date}>{event.displayDate}</time>
            </p>
            <div>
              <h3 className="text-lg font-semibold leading-snug text-slate-100">{event.title}</h3>
              <p className="text-pretty-pro mt-1 leading-relaxed text-slate-400">{event.description}</p>
              {event.sourceUrl && (
                <a
                  href={event.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-brand mt-1 inline-flex min-h-11 items-center gap-1 text-[0.9375rem]"
                >
                  View source
                  <span className="sr-only">: {event.title} (opens in a new tab)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}

export default NvidiaStoryTimeline;
