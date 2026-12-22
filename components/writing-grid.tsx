import { SectionSubhead } from "@/components/section-shell";
import WritingCard, { WritingPoster } from "@/components/writing-card";
import type { WritingItem } from "@/lib/content";

interface WritingGridProps {
  featured: WritingItem[];
  archive: WritingItem[];
}

/** The /writing index: the lead essay in orange, the other featured ones, then everything else by date. */
export default function WritingGrid({ featured, archive }: WritingGridProps) {
  return (
    <>
      {featured.length > 0 && (
        <div className="mb-16 md:mb-20">
          <SectionSubhead className="mb-5">Featured essays</SectionSubhead>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((post, index) => (
              <li key={post.href} className={index === 0 ? "sm:col-span-full" : undefined}>
                <WritingPoster item={post} lead={index === 0} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <SectionSubhead className="mb-5">Archive</SectionSubhead>
      <ul className="border-b border-slate-700">
        {archive.map((post) => (
          <li key={post.href}>
            <WritingCard item={post} />
          </li>
        ))}
      </ul>
    </>
  );
}
