"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { GraduationCap } from "lucide-react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/practice", label: "Practice" },
  { href: "/topics", label: "Topics" },
  { href: "/progress", label: "Progress" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b border-board-900 bg-board-900 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-chalk-400 text-board-950">
            <GraduationCap className="size-5" aria-hidden />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">PassMark</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "rounded-md px-3 py-1.5 transition-colors",
                  active ? "bg-white/15 text-chalk-300" : "text-board-100 hover:bg-white/10",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href="#assistant"
            className="ml-1 rounded-md bg-chalk-400 px-3 py-1.5 font-semibold text-board-950 lg:hidden"
          >
            Ask coach
          </a>
        </nav>
      </div>
    </header>
  );
}
