"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { nvidiaStoryData } from "@/lib/content";
import { AnimatedNumber } from "@/components/animated-number";

const { marketCapDrop, marketCapDropDisplay } = nvidiaStoryData.stats;

/**
 * The page's one large gesture: a full-width orange band with the figure in
 * it, under a rule that runs across the page and then falls by the figure's
 * full height. Server markup, no-JS and reduced-motion readers all get the
 * final number; everyone else sees it count up once.
 */
export function MarketCapDrop() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="light band-hot">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="grid grid-cols-[auto_minmax(0,1fr)]">
          {/* The rule is two borders: across the top and down the side of the figure... */}
          <p
            data-figure={marketCapDropDisplay}
            // `before:` holds the settled width, so the rule stays put while the digits change.
            className="border-r-4 border-t-4 border-brand pr-4 pt-4 font-display font-extrabold leading-[0.9] tracking-[-0.055em] before:block before:h-0 before:overflow-hidden before:content-[attr(data-figure)] sm:pr-8 sm:pt-8 lg:pr-12"
            style={{ fontSize: "clamp(5rem, 22vw, 18.5rem)" }}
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
          <div className="border-b-4 border-brand" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xl leading-snug sm:text-2xl">
          <span className="font-bold">Single-day market cap drop.</span> The largest in stock market history.
        </p>
      </div>
    </div>
  );
}

export default MarketCapDrop;
