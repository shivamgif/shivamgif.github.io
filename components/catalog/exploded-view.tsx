"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

const layers = [["Glass", "#bfe3f5"], ["Display", "#40122b"], ["Circuit", "#2f8f63"], ["Battery", "#f0b429"], ["Case", "#b01248"]];

function Layer({ name, color, i, spread }: { name: string; color: string; i: number; spread: MotionValue<number> }) {
  const y = useTransform(spread, (s) => (i - 2) * (7 + s * 33));
  const opacity = useTransform(spread, [0.35, 0.8], [0, 1]);
  return (
    <motion.div style={{ y, zIndex: 5 - i }} className="absolute inset-0 grid place-items-center">
      <div className="h-28 w-28 rounded-2xl border border-white/60 shadow-md" style={{ background: color, transform: "rotateX(62deg) rotateZ(45deg)" }} />
      <motion.span style={{ opacity }} className="absolute left-[calc(50%+92px)] whitespace-nowrap text-xs font-semibold before:mr-2 before:inline-block before:h-px before:w-4 before:bg-ink before:align-middle">{name}</motion.span>
    </motion.div>
  );
}

// Scroll inside the box. On a page, drop the container and track a tall section.
export default function ExplodedView() {
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: box });
  const spread = useTransform(scrollYProgress, [0, 0.4, 0.65, 1], [0, 1, 1, 0]);
  return (
    <div ref={box} tabIndex={0} aria-label="Scroll to explode the product" className="relative h-full w-full overflow-y-auto rounded-xl bg-white/70">
      <div className="h-[360%]">
        <div className="sticky top-0 h-[27.8%] overflow-hidden">
          <div className="absolute inset-0 -translate-x-6">
            {layers.map(([name, color], i) => <Layer key={name} {...{ name, color, i, spread }} />)}
          </div>
          <p className="absolute bottom-2 left-3 text-xs text-dim">Scroll ↓</p>
        </div>
      </div>
    </div>
  );
}
