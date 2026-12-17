"use client";

import { useRef } from "react";

const RADIUS = 110, PUSH = 46;

// Letters near the cursor are pushed away; an overshooting ease springs them home.
export default function MagneticType({ text = "MAGNETIC" }: { text?: string }) {
  const word = useRef<HTMLParagraphElement>(null);

  function move(clientX?: number, clientY?: number) {
    const el = word.current!, box = el.getBoundingClientRect();
    for (const letter of el.children as HTMLCollectionOf<HTMLElement>) {
      // offsetLeft ignores transforms, so a moving letter never chases itself.
      const dx = box.left + letter.offsetLeft + letter.offsetWidth / 2 - (clientX ?? 1e6);
      const dy = box.top + letter.offsetTop + letter.offsetHeight / 2 - (clientY ?? 1e6);
      const far = Math.hypot(dx, dy) || 1, force = Math.max(0, 1 - far / RADIUS) * PUSH;
      letter.style.transform = `translate(${(dx / far) * force}px,${(dy / far) * force}px) rotate(${(dx / far) * force * 0.5}deg)`;
    }
  }

  return (
    <div className="grid h-full w-full touch-pan-y place-items-center" onPointerMove={(e) => move(e.clientX, e.clientY)} onPointerLeave={() => move()}>
      <p ref={word} aria-label={text} className="section-heading relative cursor-default select-none !text-[clamp(38px,5vw,60px)]">
        {[...text].map((c, i) => (
          <span key={i} aria-hidden className="inline-block transition-transform duration-500 ease-[cubic-bezier(.2,2.2,.4,1)]">{c}</span>
        ))}
      </p>
    </div>
  );
}
