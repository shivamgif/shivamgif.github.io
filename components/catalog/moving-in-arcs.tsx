"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

export default function MovingInArcs() {
  return (
    <Compare labels={["Straight line", "Arc"]}>
      {(after) => (
        <div className="relative h-28 w-36">
          <svg viewBox="0 0 144 112" className="absolute inset-0 fill-none stroke-dim" strokeDasharray="3 6" aria-hidden>
            <path d={after ? "M18 90C18 90 46 26 67 26C90 26 122 76 122 76" : "M18 90L122 76"} />
          </svg>
          <span className="absolute bottom-3 right-1 grid size-10 place-items-center rounded-lg bg-ink text-lg text-white">🛒</span>
          {/* Ease the two axes differently and the path bends by itself. */}
          <motion.span
            className="absolute left-2 top-20 size-5 rounded-full bg-accent"
            animate={after ? { x: 104, y: [0, -64, -14], scale: [1, 1.2, 0.3] } : { x: 104, y: -14, scale: [1, 1, 0.3] }}
            transition={{ delay: 0.3, duration: 0.9, ease: "linear", y: after ? { delay: 0.3, duration: 0.9, times: [0, 0.47, 1], ease: ["easeOut", "easeIn"] } : undefined }}
          />
        </div>
      )}
    </Compare>
  );
}
