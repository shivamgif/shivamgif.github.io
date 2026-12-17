import type { Dict } from "@/lib/i18n";

export function Contact({ dict }: { dict: Dict }) {
  const items = [
    { label: "shivam.rajput@rwth-aachen.de", href: "mailto:shivam.rajput@rwth-aachen.de" },
    { label: "GitHub", href: "https://github.com/shivamgif" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shivamgif/" },
  ];
  return (
    <div>
      <h2 className="section-heading">{dict.contact.heading}</h2>
      <p className="mb-8 text-xl leading-relaxed text-dim">{dict.contact.lead}</p>
      {items.map(({ label, href }) => (
        <a key={href} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
          className="flex justify-between gap-2 border-t border-line py-4 transition-colors hover:text-accent sm:text-xl">
          <span className="break-all">{label}</span><span aria-hidden>↗</span>
        </a>
      ))}
    </div>
  );
}
