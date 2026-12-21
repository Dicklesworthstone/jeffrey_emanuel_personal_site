import { cn } from "@/lib/utils";

/*
  Section header ladder. SectionShell below is the canonical title / kicker
  stack; pages that need a piece of it outside a SectionShell use the two small
  components exported here instead of hand-rolling the classes, so the sizes
  and colours stay on one ladder:

    Eyebrow          text-sm semibold, brand                label above a title
    SectionShell h1  clamp(2.5rem, 5.5vw, 4.25rem) serif    page title
    SectionShell h2  clamp(1.875rem, 3.6vw, 2.75rem) serif  section title
    SectionSubhead   text-2xl serif                         sub-section heading
*/
type EyebrowProps = {
  children: React.ReactNode;
  className?: string;
};

export function Eyebrow({ children, className }: EyebrowProps) {
  return <span className={cn("text-sm font-semibold text-brand", className)}>{children}</span>;
}

type SectionSubheadProps = {
  children: React.ReactNode;
  className?: string;
  as?: "h2" | "h3" | "h4";
  id?: string;
};

export function SectionSubhead({ children, className, as: Tag = "h2", id }: SectionSubheadProps) {
  return (
    <Tag
      id={id}
      className={cn("font-display text-2xl font-semibold leading-tight tracking-tight text-slate-100", className)}
    >
      {children}
    </Tag>
  );
}

type Props = {
  id?: string;
  /** Use only when it carries a fact the title doesn't ("31 essays, 2024 to 2026"). */
  eyebrow?: string;
  title: React.ReactNode;
  kicker?: string;
  /** Sits under the kicker: a CTA or a "see all" link. */
  aside?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  /** Use headingLevel={1} for the first section on a page to ensure proper h1 hierarchy */
  headingLevel?: 1 | 2;
  /**
   * "stack" (default): header above full-width content.
   * "split": from lg up the header holds the left third and the content the
   * rest, so short sections don't leave half the page empty.
   */
  layout?: "stack" | "split";
};

/** Server component: no entrance animation, the server markup is the settled page. */
export default function SectionShell({
  id,
  eyebrow,
  title,
  kicker,
  aside,
  children,
  className,
  headingLevel = 2,
  layout = "stack",
}: Props) {
  const HeadingTag = `h${headingLevel}` as const;
  const split = layout === "split";

  // Generate a unique heading ID for aria-labelledby
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <section
      data-section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative mx-auto max-w-7xl scroll-mt-16 px-4 sm:px-6 lg:px-8",
        // A page title clears the fixed 64px header; section titles just keep rhythm.
        headingLevel === 1 ? "pb-12 pt-28 md:pb-16 md:pt-36" : "py-14 md:py-20",
        split && "lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16",
        className
      )}
    >
      {/* In the split layout the title stays beside its rows while a long list scrolls past. */}
      <div className={cn("max-w-3xl", split && "lg:sticky lg:top-28 lg:self-start")}>
        {eyebrow && (
          <p className="mb-3">
            <Eyebrow>{eyebrow}</Eyebrow>
          </p>
        )}
        <HeadingTag
          id={headingId}
          className="text-balance-pro font-display font-semibold leading-[1.06] tracking-tight text-slate-100"
          style={{
            fontSize: headingLevel === 1 ? "clamp(2.5rem, 5.5vw, 4.25rem)" : "clamp(1.875rem, 3.6vw, 2.75rem)",
          }}
        >
          {title}
        </HeadingTag>
        {kicker && (
          <p
            className={cn(
              "text-pretty-pro max-w-2xl leading-relaxed text-slate-400",
              headingLevel === 1 ? "mt-6 text-lg md:text-xl" : "mt-4 text-lg"
            )}
          >
            {kicker}
          </p>
        )}
        {aside && <div className="mt-6">{aside}</div>}
      </div>

      {children && <div className={cn("mt-10", split ? "lg:mt-1.5" : "md:mt-12")}>{children}</div>}
    </section>
  );
}
