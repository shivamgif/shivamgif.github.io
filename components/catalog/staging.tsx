"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

export default function Staging() {
  return (
    <Compare labels={["Everything moves", "One thing leads"]}>
      {(after) => (
        <div className="grid grid-cols-2 gap-2">
          {[0, 1, 2, 3].map((i) => {
            const lead = i === 1;
            return (
              <motion.div
                key={i}
                className={`grid h-16 w-14 place-items-center rounded-lg text-xs font-bold ${lead ? "bg-accent text-white" : "bg-blush"}`}
                animate={after
                  ? lead ? { scale: 1.18, zIndex: 1 } : { opacity: 0.4, scale: 0.94, filter: "blur(1.5px)" }
                  : { scale: [1, 1.12, 1], rotate: [0, i % 2 ? 6 : -6, 0] }}
                transition={after ? { delay: 0.4, duration: 0.4 } : { repeat: 4, duration: 0.6, delay: i * 0.13 }}
              >
                {lead ? "Pay" : ""}
              </motion.div>
            );
          })}
        </div>
      )}
    </Compare>
  );
}
