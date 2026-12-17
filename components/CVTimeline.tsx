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
    <ol className="relative before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-[linear-gradient(rgb(74_20_48/.4),rgb(74_20_48/.06))]">
      {chronologicalCv.map((e) => (
        <li key={e.id} data-pose={e.id} className="relative scroll-mt-[30vh] pl-9">
          <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full bg-accent shadow-[0_0_0_5px_rgb(189_23_80/.16)]" />
          <div className="min-w-0">
            <div className="text-[13px] font-semibold tracking-[.14em] text-accent">
              {e.from === e.to ? e.from : `${e.from} — ${e.to}`}
            </div>
            <h3 className="card-title mt-2 text-2xl md:text-[28px]">{e.title[locale]}</h3>
            <div className="mt-1 text-[15px] font-medium">{e.org}</div>
            {e.detail[locale] && (
              <p className="relative mt-3 pl-[1.1em] text-sm leading-relaxed text-dim before:absolute before:left-0 before:content-['—']">
                {e.detail[locale]}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
