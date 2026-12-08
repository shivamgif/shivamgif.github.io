"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import type { Dict, Locale } from "@/lib/i18n";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";

const SHADOWS = ["var(--color-blue)", "var(--color-accent)"];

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
      className="relative sm:h-[var(--h)]"
    >
      <div className="overflow-hidden sm:sticky sm:top-0 sm:flex sm:h-screen sm:items-center">
        <SectionHeading num="02 /" label={dict.work.heading} className="z-10 ml-6 mt-16 sm:absolute sm:left-[6vw] sm:top-[13vh] sm:m-0" />
        <motion.div
          ref={track}
          style={{ x }}
          className="flex flex-col max-sm:!transform-none sm:h-[72vh] sm:flex-row sm:pl-[45vw]"
        >
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => show(p)}
              className="group flex w-full flex-none flex-col gap-6 border-t border-[var(--color-line)] px-6 py-10 text-left transition-colors hover:bg-[rgb(255_249_223/.03)] sm:w-[min(640px,70vw)] sm:border-l sm:border-t-0 sm:px-[clamp(28px,4vw,60px)] sm:py-0 sm:last:border-r"
            >
              <span className="font-mono text-xs tracking-[.3em] text-[var(--color-yellow)]">
                {String(i + 1).padStart(2, "0")} · {p.year}
              </span>
              <h3 className="text-2xl font-bold leading-[1.06] text-[var(--color-paper)] transition-colors group-hover:text-[var(--color-yellow)] md:text-4xl">
                {p.title}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {p.stack.map((t) => (
                  <li key={t} className="rounded-full border border-[var(--color-line)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--color-dim)]">
                    {t}
                  </li>
                ))}
              </ul>
              <div
                className="relative mt-auto aspect-[3/2] w-[min(300px,100%)] self-end overflow-hidden border-[3px] border-[var(--color-ink)] bg-[#1d2124] transition-transform group-hover:-translate-y-1"
                style={{ boxShadow: `8px 8px 0 ${SHADOWS[i % 2]}` }}
              >
                {p.preview.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.preview.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full place-items-center bg-[radial-gradient(120%_120%_at_30%_25%,rgb(48_55_60/.5),#1d2124)] text-7xl font-black text-[rgb(255_249_223/.16)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}
              </div>
            </button>
          ))}
        </motion.div>
        <div className="absolute bottom-[5vh] left-1/2 hidden h-0.5 w-[min(280px,40vw)] -translate-x-1/2 overflow-hidden rounded bg-[rgb(255_249_223/.18)] sm:block">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-[var(--color-yellow)]" />
        </div>
        <div className="meta absolute bottom-[5vh] right-[6vw] hidden sm:block">{dict.work.hint} →</div>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        className="m-auto max-h-[88vh] w-[min(860px,92vw)] overflow-y-auto border-[6px] border-[var(--color-ink)] bg-[var(--color-paper)] p-0 text-[var(--color-ink)] shadow-[14px_14px_0_var(--color-blue)]"
      >
        <form method="dialog" className="sticky top-0 z-10 flex justify-end p-3">
          <button className="border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-3 py-1 font-mono text-xs font-black uppercase shadow-[3px_3px_0_var(--color-ink)]">
            {dict.work.close} ✕
          </button>
        </form>
        {open && <ProjectCard project={open} locale={locale} dict={dict} />}
      </dialog>
    </section>
  );
}
