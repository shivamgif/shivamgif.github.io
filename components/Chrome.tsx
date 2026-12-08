import type { Dict, Locale } from "@/lib/i18n";
import { LangToggle } from "./LangToggle";

// Fixed hairline frame with corner marks and small meta labels around the stage.
export function Chrome({ dict, locale }: { dict: Dict; locale: Locale }) {
  const base = `/${locale}/`;
  const mark = "absolute text-[13px] leading-none text-[var(--color-dim)] opacity-60";
  return (
    <div className="pointer-events-none fixed inset-0 z-40 [--m:clamp(12px,2.4vh,30px)]">
      <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(var(--color-night)_58%,transparent)] sm:hidden" />
      <div className="absolute inset-[var(--m)] border border-[var(--color-line)]" />
      <span className={`${mark} left-[var(--m)] top-[var(--m)] -translate-x-1/2 -translate-y-1/2`}>+</span>
      <span className={`${mark} right-[var(--m)] top-[var(--m)] translate-x-1/2 -translate-y-1/2`}>+</span>
      <span className={`${mark} bottom-[var(--m)] left-[var(--m)] -translate-x-1/2 translate-y-1/2`}>+</span>
      <span className={`${mark} bottom-[var(--m)] right-[var(--m)] translate-x-1/2 translate-y-1/2`}>+</span>

      <div className="absolute left-[calc(var(--m)+18px)] top-[calc(var(--m)+14px)] flex flex-col gap-2">
        <a href={base} className="pointer-events-auto w-fit bg-[var(--color-yellow)] px-2 py-1 font-mono text-xs font-black tracking-wider text-[var(--color-ink)] shadow-[3px_3px_0_var(--color-accent)]">
          SHIVAM/RAJPUT
        </a>
        <nav className="meta flex gap-4">
          {(["work", "cv", "contact"] as const).map((k) => (
            <a key={k} href={`${base}#${k}`} className="pointer-events-auto transition-colors hover:text-[var(--color-yellow)]">
              {dict.nav[k]}
            </a>
          ))}
        </nav>
      </div>

      <div className="pointer-events-auto absolute right-[calc(var(--m)+14px)] top-[calc(var(--m)+10px)]">
        <LangToggle current={locale} />
      </div>

      <div className="meta absolute bottom-[calc(var(--m)+14px)] left-[calc(var(--m)+18px)] hidden sm:block">
        Aachen · DE
      </div>
      <div className="meta absolute right-[calc(var(--m)+6px)] top-1/2 hidden -translate-y-1/2 [writing-mode:vertical-rl] sm:block">
        RL · BCI · Full-stack
      </div>
    </div>
  );
}
