"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

const cards = [["Waves", "#2f8f83"], ["Bloom", "#d93a72"], ["Dune", "#b86e00"], ["Dusk", "#4a3aa8"], ["Moss", "#3f7a35"]];

export default function CarouselDepth() {
  const [at, setAt] = useState(1);
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5">
      <div className="relative h-44 w-full overflow-hidden">
        {cards.map(([name, color], i) => {
          const d = i - at, far = Math.abs(d);
          return (
            <motion.button
              key={name}
              type="button"
              aria-current={!d}
              onClick={() => setAt(i)}
              className="card-title absolute left-1/2 top-2 -ml-16 flex h-40 w-32 items-end rounded-2xl p-4 text-xl text-white"
              style={{ background: color, zIndex: 10 - far }}
              initial={false}
              animate={{ x: d * 96, scale: 1 - Math.min(far, 3) * 0.17, filter: `blur(${far * 2.5}px)`, opacity: far > 2 ? 0 : 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              {name}
            </motion.button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Btn aria-label="Previous" onClick={() => setAt(Math.max(0, at - 1))}>←</Btn>
        <Btn aria-label="Next" onClick={() => setAt(Math.min(cards.length - 1, at + 1))}>→</Btn>
      </div>
    </div>
  );
}
