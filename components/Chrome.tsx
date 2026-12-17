import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import { LangToggle } from "./LangToggle";

export function Chrome({ dict, locale }: { dict: Dict; locale: Locale }) {
  return (
    <header className="controls">
      <nav>
        <a href="#cv">{dict.nav.cv}</a>
        <a href="#work">{dict.nav.work}</a>
        <a href="#contact">{dict.nav.contact}</a>
        <Link href="/catalog/">{dict.nav.catalog}</Link>
      </nav>
      {/* The menu is hidden on small screens, so the catalog gets an icon there. */}
      <Link href="/catalog/" aria-label={dict.nav.catalog} className="compact-only">
        <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
          <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" />
        </svg>
      </Link>
      <a href="https://github.com/shivamgif" aria-label="GitHub" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
            <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.05.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.6-1.22-1.6-1-.68.07-.67.07-.67 1.11.08 1.69 1.14 1.69 1.14.98 1.68 2.58 1.2 3.21.91.1-.71.39-1.2.7-1.48-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.14-2.95-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.5 10.5 0 0 1 5.52 0c2.1-1.43 3.02-1.13 3.02-1.13.61 1.52.23 2.64.12 2.92.71.77 1.14 1.75 1.14 2.95 0 4.23-2.58 5.16-5.04 5.43.4.35.75 1.02.75 2.06v3c0 .29.2.64.76.53A11 11 0 0 0 12 1Z" />
          </svg>
        </a>
        <LangToggle current={locale} />
    </header>
  );
}
