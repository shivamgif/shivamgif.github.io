"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, type Locale } from "@/lib/i18n";

export function LangToggle({ current }: { current: Locale }) {
  const pathname = usePathname() ?? "/";

  const hrefFor = (next: Locale) => {
    const re = new RegExp(`^/(${locales.join("|")})(?=/|$)`);
    const stripped = pathname.replace(re, "");
    const suffix = stripped && stripped !== "/" ? stripped : "/";
    return `/${next}${suffix}`;
  };

  return (
    <div className="flex gap-1 rounded-full border border-[var(--color-line)] bg-[rgb(12_16_24/.7)] p-1 font-mono text-[11px] font-bold tracking-wider backdrop-blur-md">
      {locales.map((l) => {
        const active = l === current;
        return (
          <Link
            key={l}
            href={hrefFor(l)}
            replace
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              active
                ? "bg-[var(--color-yellow)] text-[var(--color-ink)]"
                : "text-[var(--color-dim)] hover:text-[var(--color-paper)]"
            }`}
          >
            {localeNames[l]}
          </Link>
        );
      })}
    </div>
  );
}
