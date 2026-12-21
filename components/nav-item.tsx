import Link from "next/link";
import { cn } from "@/lib/utils";

interface NavItemProps {
  href: string;
  label: string;
  active: boolean;
}

/** One link in the desktop header bar. The current page is underlined in brand. */
export default function NavItem({ href, label, active }: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-11 items-center whitespace-nowrap px-2.5 text-[0.9375rem] font-medium underline-offset-[10px] transition-colors xl:px-3",
        active
          ? "text-white underline decoration-brand decoration-2"
          : "text-slate-400 hover:text-white"
      )}
    >
      {label}
    </Link>
  );
}
