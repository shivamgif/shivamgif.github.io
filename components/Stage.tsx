"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const Avatar3D = dynamic(() => import("./Avatar3D"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <svg viewBox="0 0 40 40" className="h-14 w-14 animate-spin [animation-duration:2.4s]" aria-hidden>
        <circle cx="20" cy="20" r="16" fill="none" stroke="rgb(255 249 223 / .12)" strokeWidth="3" />
        <circle cx="20" cy="20" r="16" fill="none" stroke="var(--color-yellow)" strokeWidth="3" strokeLinecap="round" strokeDasharray="30 100" />
      </svg>
    </div>
  ),
});

// One pose per section: x (vw), y (vh), scale, opacity, scrim, head yaw (rad), dim on phones (text over the bust).
// Poses move the canvas with CSS, so scrolling never re-renders the raymarched bust (only the yaw does).
const POSES: Record<string, [number, number, number, number, number, number, number]> = {
  hero: [0, -22, 0.8, 1, 0, 0, 0],
  about: [24, -4, 0.85, 1, 0, -0.35, 1],
  cv: [-24, 0, 0.9, 1, 1, 0.35, 1],
  work: [0, 0, 0.55, 0.3, 0.6, 0, 1],
  contact: [0, 0, 0.9, 1, 0, 0, 0],
};
const DWELL = 0.3; // fraction of each gap where the pose holds still

export function Stage() {
  const wrap = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const yaw = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const els = [...document.querySelectorAll<HTMLElement>("[data-pose]")];
      if (!els.length || !wrap.current || !scrim.current) return;
      const tops = els.map((e) => e.getBoundingClientRect().top); // a pose is reached when its section hits the top
      let i = 0;
      while (i < els.length - 1 && tops[i + 1] <= 0) i++;
      const j = Math.min(i + 1, els.length - 1);
      let t = j === i ? 0 : Math.min(1, Math.max(0, -tops[i] / (tops[i] - tops[j] || 1)));
      t = Math.min(1, Math.max(0, (t - DWELL) / (1 - 2 * DWELL)));
      t = reduce ? Math.round(t) : t * t * (3 - 2 * t);
      const a = POSES[els[i].dataset.pose!] ?? POSES.hero;
      const b = POSES[els[j].dataset.pose!] ?? POSES.hero;
      const p = a.map((v, k) => v + (b[k] - v) * t);
      const mobile = window.innerWidth < 640;
      const s = wrap.current.style;
      s.setProperty("--x", `${mobile ? p[0] / 2 : p[0]}vw`);
      s.setProperty("--y", `${p[1]}vh`);
      s.setProperty("--s", `${p[2]}`);
      s.opacity = `${mobile ? p[3] * (1 - 0.7 * p[6]) : p[3]}`; // on phones the text sits over the bust: dim it
      scrim.current.style.opacity = `${p[4]}`;
      yaw.current = p[5];
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* calm night: fog behind the bust, a faint floor glow */}
      <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_62%,rgb(18_216_255/.09),transparent_70%),radial-gradient(38%_14%_at_50%_100%,rgb(255_230_0/.10),transparent_70%),linear-gradient(180deg,#07090d,var(--color-night)_45%,#0c1117)]" />
      <div
        ref={wrap}
        className="absolute bottom-0 left-1/2 aspect-[3/4] h-[min(86vh,120vw)] origin-bottom [mask-image:linear-gradient(to_top,transparent,#000_22%)] [transform:translateX(calc(-50%+var(--x,0vw)))_translateY(var(--y,0vh))_scale(var(--s,1))]"
      >
        <Avatar3D yawRef={yaw} />
      </div>
      <div
        ref={scrim}
        className="absolute inset-0 opacity-0 bg-[linear-gradient(to_right,transparent_25%,rgb(9_12_16/.75)_60%,var(--color-night)_92%)]"
      />
    </div>
  );
}
