"use client";

import { useEffect, useRef } from "react";

const scenes = [["Galaxy", "#1d1245", "#b9a5ff"], ["Planet", "#0e4d5c", "#8ee6d8"], ["City", "#7a1f3d", "#ffc2cf"], ["Window", "#c26a00", "#ffe9b8"]];
const STEP = 5; // each scene holds the next one at a fifth of its size

export default function InfiniteZoom() {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = box.current!;
    const panels = [...stage.current!.children] as HTMLElement[];
    function draw() {
      const end = scroller.scrollHeight - scroller.clientHeight;
      // The last panel repeats the first, so jumping back to the top is invisible.
      if (scroller.scrollTop >= end - 1) scroller.scrollTop = 1;
      const t = (scroller.scrollTop / end) * scenes.length;
      panels.forEach((panel, i) => {
        const d = t - i;
        panel.style.transform = `scale(${STEP ** d})`;
        panel.style.visibility = d > 1.35 || d < -2.5 ? "hidden" : "visible";
      });
    }
    draw();
    scroller.addEventListener("scroll", draw, { passive: true });
    return () => scroller.removeEventListener("scroll", draw);
  }, []);

  return (
    <div ref={box} tabIndex={0} aria-label="Scroll to zoom" className="h-full w-full overflow-y-auto rounded-xl">
      <div className="h-[900%]">
        <div ref={stage} className="sticky top-0 h-[11.12%] overflow-hidden">
          {[...scenes, ...scenes.slice(0, 2)].map(([name, back, ink], i) => (
            <div key={i} className="absolute inset-0 rounded-xl" style={{ background: back, color: ink }}>
              <span className="card-title absolute left-5 top-4 text-3xl">{name}</span>
              <span className="absolute inset-[18%] rounded-full border border-current opacity-40" />
              <span className="absolute inset-[30%] rounded-full border border-current opacity-70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
