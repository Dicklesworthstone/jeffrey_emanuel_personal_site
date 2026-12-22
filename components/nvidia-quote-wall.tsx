import SectionShell from "@/components/section-shell";
import { cn } from "@/lib/utils";
import { getEndorsementsByTag, nvidiaStoryData, type Endorsement } from "@/lib/content";

// Matt Levine's line leads: it is the one that says what the essay did.
const reactions = getEndorsementsByTag("nvidia").sort(
  (a, b) => Number(b.id === "levine-nvidia") - Number(a.id === "levine-nvidia")
);

// Data eyebrow: "5 reactions to the January 2025 essay" (count + month derived from content)
const ESSAY_MONTH = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${nvidiaStoryData.stats.publishDate}T00:00:00Z`));

function Reaction({ item, lead }: { item: Endorsement; lead: boolean }) {
  const attribution = [item.author.name, item.author.title, item.author.company].filter(Boolean).join(", ");

  return (
    <figure className={cn("border-t border-slate-700 py-6 md:py-8", lead && "sm:col-span-2")}>
      <blockquote
        className={cn(
          "text-pretty-pro font-display text-slate-100",
          lead ? "text-3xl font-bold leading-[1.1] tracking-[-0.025em] sm:text-5xl" : "text-xl font-medium leading-snug"
        )}
      >
        <p>&ldquo;{item.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-3 text-[0.9375rem] text-slate-400">
        {item.source.url ? (
          <a
            href={item.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-current"
          >
            {attribution}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          attribution
        )}
      </figcaption>
    </figure>
  );
}

/** Every reaction to the essay, all of them in the page rather than behind a carousel. */
export function NvidiaQuoteWall() {
  return (
    <SectionShell
      id="quotes"
      eyebrow={`${reactions.length} reactions to the ${ESSAY_MONTH} essay`}
      title="What They're Saying"
      kicker="Reactions from industry leaders, media outlets, and the tech community."
    >
      <div className="grid gap-x-12 border-b border-slate-700 sm:grid-cols-2">
        {reactions.map((item, index) => (
          <Reaction key={item.id} item={item} lead={index === 0} />
        ))}
      </div>
    </SectionShell>
  );
}

export default NvidiaQuoteWall;
