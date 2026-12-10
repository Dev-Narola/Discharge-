"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  {
    href: "/",
    label: "Queue",
    icon: (
      <>
        <path d="M3 13h4.5l1.5 3h6l1.5-3H21" />
        <path d="M5.6 5h12.8L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z" />
      </>
    ),
  },
  {
    href: "/brands",
    label: "Brands",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 20a6.5 6.5 0 0 0-3-5.6" />
      </>
    ),
  },
];

/** One nav: a translucent bottom tab bar on phones, a sidebar on desktop. */
export default function Nav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-graphite/75 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-3 md:pt-8"
    >
      <p className="hidden px-3 pb-5 text-[15px] font-semibold tracking-tight md:block">
        Discharge
      </p>
      {ITEMS.map(({ href, label, icon }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium md:min-h-9 md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-control md:px-3 md:text-[13px] ${
              active ? "text-lime md:bg-white/10 md:text-white" : "text-smoke hover:text-white"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`size-6 md:size-[18px] ${active ? "text-lime" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              {icon}
            </svg>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
