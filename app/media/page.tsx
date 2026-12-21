import SectionShell, { SectionSubhead } from "@/components/section-shell";
import { type MediaItem, mediaItems } from "@/lib/content";
import { formatDate } from "@/lib/utils";

const GROUPS: { title: string; kind: MediaItem["kind"] }[] = [
  { title: "Podcasts", kind: "Podcast" },
  { title: "News Articles", kind: "Article" },
  { title: "Tech Blogs", kind: "Blog" },
  { title: "Profiles", kind: "Profile" },
];

/** Newest first; items without an evidenced date keep their authored order after the dated ones. */
function itemsOfKind(kind: MediaItem["kind"]): MediaItem[] {
  return mediaItems
    .filter((item) => item.kind === kind)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

function MediaRow({ item }: { item: MediaItem }) {
  return (
    <article className="group relative border-t border-slate-700 py-5">
      <p className="flex flex-wrap justify-between gap-x-6 text-[0.9375rem]">
        <span className="text-slate-300">{item.outlet}</span>
        {item.date && (
          <time dateTime={item.date} className="tabular-nums text-slate-500">
            {formatDate(item.date)}
          </time>
        )}
      </p>
      <h3 className="text-balance-pro mt-1 font-display text-xl font-semibold leading-snug text-slate-100">
        <a
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          className="decoration-brand decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {item.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </h3>
      <p className="text-pretty-pro mt-1.5 line-clamp-2 text-[0.9375rem] leading-relaxed text-slate-400">{item.blurb}</p>
    </article>
  );
}

export default function MediaPage() {
  return (
    <SectionShell
      id="media"
      eyebrow={`${mediaItems.length} media appearances`}
      title={<>Press, podcasts, and <span className="whitespace-nowrap">long-form</span> conversations</>}
      kicker="Coverage of the Nvidia essay that contributed to a $600B single-day market cap drop, my agentic coding tools, Lumera Network, and how AI is reshaping markets."
      headingLevel={1}
    >
      <div className="space-y-12 lg:space-y-16">
        {GROUPS.map(({ title, kind }) => {
          const items = itemsOfKind(kind);
          if (items.length === 0) return null;
          return (
            <div key={kind} className="lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
              <SectionSubhead className="mb-4 lg:sticky lg:top-28 lg:mb-0 lg:self-start">{title}</SectionSubhead>
              <ul className="border-b border-slate-700">
                {items.map((item) => (
                  <li key={item.title}>
                    <MediaRow item={item} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
}
