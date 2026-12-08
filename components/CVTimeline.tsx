import { cv } from "@/content/cv";
import type { Locale } from "@/lib/i18n";

const dateRank = (value: string) => {
  if (value === "now" || value === "ongoing") return 999999;
  const [month, year] = value.split(".").map(Number);
  return year * 12 + month;
};

export function CVTimeline({ locale }: { locale: Locale }) {
  const chronologicalCv = [...cv].sort((a, b) => {
    const endDiff = dateRank(b.to) - dateRank(a.to);
    if (endDiff !== 0) return endDiff;
    return dateRank(b.from) - dateRank(a.from);
  });

  // Right-hand column with a fading hairline rail; generous gaps keep the avatar (posed left) in view.
  return (
    <ol className="relative ml-auto w-[min(480px,90vw)] before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-[linear-gradient(rgb(255_249_223/.3),rgb(255_249_223/.04))] sm:mr-[6vw]">
      {chronologicalCv.map((e) => (
        <li key={e.id} className="relative pb-[22vh] pl-9 last:pb-[10vh]">
          <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full bg-[var(--color-yellow)] shadow-[0_0_0_4px_rgb(255_230_0/.14)]" />
          <div className="rounded-2xl max-sm:bg-[rgb(9_12_16/.55)] max-sm:p-5 max-sm:backdrop-blur-sm">
            <div className="font-mono text-xs tracking-[.18em] text-[var(--color-dim)]">
              {e.from} — {e.to}
            </div>
            <h3 className="mt-2 text-xl font-bold leading-tight text-[var(--color-paper)] md:text-2xl">{e.title[locale]}</h3>
            <div className="mt-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">{e.org}</div>
            {e.detail[locale] && (
              <p className="relative mt-3 pl-[1.1em] text-sm leading-relaxed text-[rgb(255_249_223/.9)] before:absolute before:left-0 before:text-[var(--color-dim)] before:content-['—']">
                {e.detail[locale]}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
