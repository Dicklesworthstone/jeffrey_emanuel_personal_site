"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
// Root-layout chrome: import from the small site-config module, not lib/content,
// so every route doesn't ship the full content chunk (see lib/site-config.ts).
import { siteConfig, navItems, products } from "@/lib/site-config";

const elsewhere = [
  { href: siteConfig.social.github, label: "GitHub" },
  { href: siteConfig.social.x, label: "X" },
  { href: siteConfig.social.linkedin, label: "LinkedIn" },
];

const linkClass =
  "inline-flex min-h-11 items-center text-[0.9375rem] text-slate-400 transition-colors hover:text-white lg:min-h-9";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}

export default function SiteFooter() {
  const pathname = usePathname() ?? "";
  // Those two pages already end on the inquiry form / the email address.
  const showInvitation = !/^\/(consulting|contact)\/?$/.test(pathname);

  return (
    <footer className="mt-16 border-t border-slate-700 lg:mt-24" aria-label="Site footer">
      {showInvitation && (
        <div className="border-b border-slate-700 bg-slate-900">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-balance-pro font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-slate-100 lg:text-6xl">
                Putting AI to work at your firm?
              </p>
              <p className="text-pretty-pro mt-4 text-lg leading-relaxed text-slate-300">
                Tell me what you&apos;re trying to do and where you&apos;re unsure.
                I read every note myself.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
              <Link href="/consulting" data-cta="footer" className="btn-primary">
                Work with me
              </Link>
              <a href={`mailto:${siteConfig.email}`} data-cta="footer-email" className="btn-secondary">
                {siteConfig.email}
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_1.2fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <p className="font-display text-xl font-bold tracking-tight text-slate-100">
              {siteConfig.name}
            </p>
            <p className="mt-3 max-w-xs text-[0.9375rem] leading-relaxed text-slate-400">
              Tools for AI agents, and everything I build with them.
            </p>
          </div>

          <Column title="Products">
            {products.map((product) => (
              <li key={product.id}>
                {/* No noreferrer: see the note on `products` in lib/site-config.ts */}
                <a href={product.href} target="_blank" rel="noopener" data-cta="footer-product" className={linkClass}>
                  {product.name}
                </a>
              </li>
            ))}
          </Column>

          {/* Two columns on phones: the long list takes the right one, the short lists stack on the left */}
          <nav aria-label="Footer navigation" className="row-span-2 lg:row-span-1">
            <Column title="Site">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </Column>
          </nav>

          <Column title="Elsewhere">
            {elsewhere.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noreferrer noopener" className={linkClass}>
                  {item.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${siteConfig.email}`} className={linkClass}>
                Email
              </a>
            </li>
            <li>
              <a href="/rss.xml" className={linkClass}>
                RSS
              </a>
            </li>
          </Column>
        </div>

        {/* The year of the last build. In January a visitor's clock can be a year
            ahead of it, and that mismatch is harmless. */}
        <p className="mt-12 text-sm text-slate-500" suppressHydrationWarning>
          &copy; {new Date().getFullYear()} Jeffrey Emanuel. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
