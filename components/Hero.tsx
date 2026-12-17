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
      <a href="#cv" className="scroll-cue meta">
        {dict.hero.scroll}
        <span />
      </a>
    </section>
  );
}
