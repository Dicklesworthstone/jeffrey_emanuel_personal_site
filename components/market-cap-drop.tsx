"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { nvidiaStoryData } from "@/lib/content";
import { AnimatedNumber } from "@/components/animated-number";

const { marketCapDrop, marketCapDropDisplay } = nvidiaStoryData.stats;

/**
 * The page's one large gesture: the figure, under a rule that runs across the
 * page and then falls by the figure's full height. Server markup, no-JS and
 * reduced-motion readers all get the final number; everyone else sees it count
 * up once.
 */
export function MarketCapDrop({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className={cn("grid grid-cols-[auto_minmax(0,1fr)]", className)}>
      {/* The rule is two borders: across the top and down the side of the figure... */}
      <p
        data-figure={marketCapDropDisplay}
        className={cn(
          "border-r-2 border-t-2 border-brand pr-5 pt-4 font-display font-semibold leading-none tracking-[-0.03em] text-slate-100 sm:pr-8 sm:pt-6 lg:pr-12",
          // Holds the settled width, so the rule stays put while the digits change.
          "before:block before:h-0 before:overflow-hidden before:content-[attr(data-figure)]"
        )}
        style={{ fontSize: "clamp(5rem, 21vw, 17rem)" }}
      >
        <AnimatedNumber
          value={marketCapDrop / 1_000_000_000}
          duration={1600}
          prefix="$"
          suffix="B"
          isVisible={isInView}
        />
      </p>
      {/* ...then along the bottom of whatever is left of the row. */}
      <div className="border-b-2 border-brand" aria-hidden="true" />
      <p className="col-span-2 mt-5 text-lg text-slate-300">
        <span className="font-semibold text-slate-100">Single-day market cap drop.</span>{" "}
        The largest in stock market history.
      </p>
    </div>
  );
}

export default MarketCapDrop;
