"use client";

import { animate } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { Btn } from "./ui";

const sections = [["Tide", "#14577a,#5cc8c2"], ["Ember", "#8c1c13,#f7a046"], ["Violet", "#33208a,#d66bd0"]];

// SVG turbulence pushes the pixels around; the sections swap at peak distortion.
export default function LiquidDistortion() {
  const id = useId();
  const map = useRef<SVGFEDisplacementMapElement>(null);
  const run = useRef<{ stop: () => void }>(null);
  const [at, setAt] = useState(0);
  useEffect(() => () => run.current?.stop(), []);

  function next() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setAt((at + 1) % sections.length);
    run.current?.stop();
    let swapped = false;
    run.current = animate(0, 1, {
      duration: 1.1,
      ease: "easeInOut",
      onUpdate(t) {
        map.current?.setAttribute("scale", String(Math.sin(t * Math.PI) * 190));
        if (t > 0.5 && !swapped) { swapped = true; setAt((at + 1) % sections.length); }
      },
    });
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <svg className="absolute size-0" aria-hidden>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".011 .017" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap ref={map} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="absolute -inset-10 grid place-items-center" style={{ background: `linear-gradient(130deg,${sections[at][1]})`, filter: `url(#${id})` }}>
        <p className="section-heading text-white">{sections[at][0]}</p>
      </div>
      <Btn className="!absolute bottom-4 left-1/2 -translate-x-1/2 !bg-white !text-ink" onClick={next}>Next section</Btn>
    </div>
  );
}
