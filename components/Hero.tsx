import Image from "next/image";
import type { Dict } from "@/lib/i18n";

export function Hero({ dict }: { dict: Dict }) {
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
      <a className="calendar" href="/Maachis-2027-A2.pdf" download>
        <Image src="/previews/maachis-2027.webp" width={351} height={347} alt="" />
        <span>
          <strong>{dict.hero.calendar}</strong>
          <span className="calendar-action">{dict.hero.download}</span> · A2 PDF
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
        </svg>
      </a>
      <a href="#cv" className="scroll-cue meta">
        {dict.hero.scroll}
        <span />
      </a>
    </section>
  );
}
