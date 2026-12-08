import type { Dict } from "@/lib/i18n";

export function Contact({ dict }: { dict: Dict }) {
  const items = [
    { label: "EMAIL", value: "shivam.rajput@rwth-aachen.de", href: "mailto:shivam.rajput@rwth-aachen.de" },
    { label: "GITHUB", value: "shivamgif", href: "https://github.com/shivamgif" },
    {
      label: "LINKEDIN",
      value: "shivamgif",
      href: "https://www.linkedin.com/in/shivamgif/",
    },
  ];
  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <p className="max-w-2xl text-2xl font-bold leading-tight text-[var(--color-paper)] [text-shadow:0_2px_24px_rgb(0_0_0/.7)] md:text-3xl">
        {dict.contact.lead}
      </p>
      <ul className="flex flex-wrap justify-center gap-4">
        {items.map((it, i) => (
          <li key={it.label}>
            <a
              href={it.href}
              target="_blank"
              rel="noreferrer"
              className={`block border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-4 py-3 text-left text-[var(--color-ink)] transition-transform hover:-translate-y-1 ${i % 2 ? "shadow-[6px_6px_0_var(--color-accent)]" : "shadow-[6px_6px_0_var(--color-blue)]"}`}
            >
              <div className="font-mono text-[10px] font-black tracking-wider">{it.label}</div>
              <div className="break-all text-lg font-black">{it.value} ↗</div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
