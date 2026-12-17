import { locales, localeNames, type Locale } from "@/lib/i18n";

export function LangToggle({ current }: { current: Locale }) {
  return (
    <details className="languages">
      <summary aria-label="Language">{localeNames[current]}</summary>
      <div>
        {locales.filter(l => l !== current).map(l => (
          <a key={l} href={`/${l}/`} hrefLang={l}>{localeNames[l]}</a>
        ))}
      </div>
    </details>
  );
}
