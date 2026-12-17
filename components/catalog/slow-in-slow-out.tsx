"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

export default function SlowInSlowOut() {
  return (
    <Compare labels={["Linear", "Ease in-out"]}>
      {(after) => (
        <div className="flex w-full flex-col items-center gap-6">
          <div className="w-32 border-b-2 border-dashed border-line">
            <motion.div className="mb-1 size-8 rounded-full bg-accent" animate={{ x: 96 }} transition={{ duration: 1, ease: after ? [0.75, 0, 0.25, 1] : "linear", repeat: 3, repeatType: "reverse", repeatDelay: 0.15 }} />
          </div>
          <svg viewBox="-5 -5 110 110" className="size-16 fill-none stroke-ink" strokeWidth="5" aria-hidden>
            <path d="M0 0V100H100" className="stroke-line" />
            <path d={after ? "M0 100C75 100 25 0 100 0" : "M0 100L100 0"} />
          </svg>
        </div>
      )}
    </Compare>
  );
}
