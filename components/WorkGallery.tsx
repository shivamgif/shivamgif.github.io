"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import type { Dict, Locale } from "@/lib/i18n";
import { ProjectCard } from "./ProjectCard";

// Vertical scroll drives a sticky sideways track; a card opens the project in a native <dialog>.
export function WorkGallery({ projects, locale, dict }: { projects: Project[]; locale: Locale; dict: Dict }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [dist, setDist] = useState(0);
  const [open, setOpen] = useState<Project | null>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (p) => -p * dist);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setDist(Math.max(0, el.scrollWidth - window.innerWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const show = (p: Project) => {
    setOpen(p);
    dialog.current?.showModal();
  };

  return (
    <section
      id="work"
      ref={section}
      data-pose="work"
      style={{ "--h": `calc(${dist}px + 100vh)` } as React.CSSProperties}
      className="gallery relative"
    >
      <div className="gallery-window">
        <h2 className="section-heading">{dict.work.heading}</h2>
        <motion.div
          ref={track}
          style={{ x }}
          className="gallery-track"
        >
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => show(p)}
              onFocus={(event) => {
                const el = event.currentTarget;
                // Phones and reduced motion scroll the track natively (see globals.css).
                if (!dist || !el.matches(":focus-visible") || getComputedStyle(track.current!).overflowX === "auto") return;
                const left = el.offsetLeft - innerWidth * 0.06;
                const top = section.current!.getBoundingClientRect().top + scrollY;
                window.scrollTo({ top: top + Math.min(dist, left), behavior: "instant" });
              }}
              className="gallery-card group"
            >
              <span className="text-[13px] font-semibold tracking-[.14em] text-accent">
                {String(i + 1).padStart(2, "0")} · {p.year}
              </span>
              <h3 className="card-title text-[26px] transition-colors group-hover:text-accent md:text-[34px]">
                {p.title}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {p.stack.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
              <div
                className="gallery-preview"
              >
                {p.preview.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.preview.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full flex-col justify-between gap-2 bg-[linear-gradient(135deg,#bd1750,#f0688a)] p-5 text-sm font-medium text-white md:p-7 md:text-base">
                    <span className="line-clamp-4">{p.blurb[locale]}</span>
                    <span className="text-sm font-bold">{new URL(p.preview.url).hostname} ↗</span>
                  </span>
                )}
              </div>
            </button>
          ))}
        </motion.div>
        <div className="gallery-indicator absolute bottom-[4.5svh] left-1/2 h-1 w-[min(280px,40vw)] -translate-x-1/2 overflow-hidden rounded bg-line">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-accent" />
        </div>
        <div className="gallery-indicator meta absolute bottom-[4svh] right-[5vw]">{dict.work.hint} →</div>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        aria-label={open?.title}
        className="m-auto max-h-[88vh] w-[min(860px,92vw)] overflow-y-auto rounded-xl bg-paper p-0 text-ink shadow-2xl"
      >
        <form method="dialog" className="sticky top-0 z-10 flex justify-end p-3">
          <button className="rounded-full bg-paper px-4 py-2 text-sm font-semibold shadow-md hover:text-accent">
            {dict.work.close} ✕
          </button>
        </form>
        {open && <ProjectCard project={open} locale={locale} dict={dict} />}
      </dialog>
    </section>
  );
}
