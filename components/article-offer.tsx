import Link from "next/link";
import { articleOffers, consultingPitch, heroContent, products } from "@/lib/content";

/**
 * What an essay's reader sees when they finish: one offer that fits the topic.
 * `articleOffers` in lib/content.ts decides which. Clicks are tracked through
 * `data-cta`, so GA shows which essays bring in business.
 */
export default function ArticleOffer({ slug }: { slug: string }) {
  const offer = articleOffers[slug] ?? "consulting";
  const product = products.find(({ id }) => id === offer);

  return (
    <aside aria-labelledby="article-offer-heading" className="border-t border-slate-700 bg-slate-950">
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 md:py-20 lg:px-0" data-cta={`article-${offer}`}>
        <p className="text-[0.9375rem] text-slate-400">
          {product ? (
            <>
              <span className="font-semibold text-brand">{product.name}</span> · {product.audience}
            </>
          ) : (
            <span className="font-semibold text-brand">Consulting</span>
          )}
        </p>
        <h2
          id="article-offer-heading"
          className="text-balance-pro mt-2 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-100"
        >
          {product ? product.headline : consultingPitch.title}
        </h2>
        <p className="text-pretty-pro mt-4 text-lg leading-relaxed text-slate-300">
          {product ? product.description : consultingPitch.intro}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          {product ? (
            <>
              <a href={product.href} target="_blank" rel="noopener" className="btn-primary">
                {product.cta}
                <span className="sr-only"> at {product.domain} (opens in a new tab)</span>
              </a>
              <span className="font-semibold text-slate-100">{product.price}</span>
            </>
          ) : (
            <Link href={heroContent.primaryCta.href} className="btn-primary">
              {heroContent.primaryCta.label}
            </Link>
          )}
          <Link href="/writing" className="link-brand">
            Read more articles
          </Link>
        </div>
      </div>
    </aside>
  );
}
