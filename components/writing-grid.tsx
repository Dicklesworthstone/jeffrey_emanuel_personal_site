import { SectionSubhead } from "@/components/section-shell";
import WritingCard from "@/components/writing-card";
import type { WritingItem } from "@/lib/content";

interface WritingGridProps {
  featured: WritingItem[];
  archive: WritingItem[];
}

/** The /writing index: featured essays two across, then everything else by date. */
export default function WritingGrid({ featured, archive }: WritingGridProps) {
  return (
    <>
      {featured.length > 0 && (
        <div className="mb-16 md:mb-20">
          <SectionSubhead className="mb-5">Featured essays</SectionSubhead>
          <ul className="grid gap-x-12 border-b border-slate-700 md:grid-cols-2">
            {featured.map((post) => (
              <li key={post.href}>
                <WritingCard item={post} lead />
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
