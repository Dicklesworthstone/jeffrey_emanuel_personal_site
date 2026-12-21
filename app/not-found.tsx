import type { Metadata } from "next";
import Link from "next/link";
import SectionShell from "@/components/section-shell";
import { navItems } from "@/lib/site-config";

// Server component so the 404 can carry its own <title>.
export const metadata: Metadata = {
  title: "Page not found | Jeffrey Emanuel",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SectionShell
      layout="split"
      title="Page not found"
      eyebrow="404 Error"
      kicker="The page you are looking for doesn't exist. It might have been moved, deleted, or never existed in the first place."
      headingLevel={1}
      aside={
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
          <Link href="/writing" className="btn-secondary">
            Read some essays
          </Link>
        </div>
      }
    >
      <ul className="border-b border-slate-700">
        {navItems
          .filter((item) => item.href !== "/" && item.href !== "/writing")
          .map((item) => (
            <li key={item.href} className="border-t border-slate-700">
              <Link
                href={item.href}
                className="flex min-h-14 items-center font-display text-xl font-semibold text-slate-100 decoration-brand decoration-2 underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            </li>
          ))}
      </ul>
    </SectionShell>
  );
}
