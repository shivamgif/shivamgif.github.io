import Image from "next/image";
import type { Dict } from "@/lib/i18n";

export function Hero({ dict }: { dict: Dict }) {
  const editions = [
    { name: dict.hero.india, href: "/Maachis-2027-A2.pdf" },
    { name: dict.hero.germany, href: "/Maachis-2027-Germany-A2.pdf" },
  ];

  return (
    <section id="home" data-pose="hero" className="hero">
      <div className="frame meta">
        <a href="#home" className="identity">
          <span>{dict.hero.name}</span>
          <b className="role font-medium">{dict.hero.role}</b>
        </a>
        <span className="tag">{dict.hero.tagline}</span>
        <span className="sticker-hint">{dict.hero.stickers}</span>
        <span className="location">{dict.hero.location}</span>
      </div>
      <div id="about" className="intro">
        <h1>{dict.about.heading}</h1>
        <p>{dict.about.body}</p>
      </div>
      <div className="calendar">
        <Image src="/previews/maachis-2027.webp" width={351} height={347} alt="" />
        <div>
          <strong>{dict.hero.calendar}</strong>
          {dict.hero.download} · A2 PDF
          <div className="calendar-editions">
            {editions.map(({ name, href }) => (
              <a key={href} href={href} download aria-label={`${dict.hero.download} · ${dict.hero.calendar} · ${name} (A2 PDF)`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
                </svg>
                {name}
              </a>
            ))}
          </div>
        </div>
      </div>
      <a href="#cv" className="scroll-cue meta">
        {dict.hero.scroll}
        <span />
      </a>
    </section>
  );
}
