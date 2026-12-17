"use client";

import { motion } from "framer-motion";
import { useState } from "react";

// The next theme sits on top, clipped to a circle that grows out of the toggle.
// For a whole page, do the same with document.startViewTransition().
export default function DarkModeWipe() {
  const [dark, setDark] = useState(false);
  const [wiping, setWiping] = useState(false);

  const face = (isDark: boolean) => (
    <div className={`absolute inset-0 p-6 ${isDark ? "bg-[#1d1420] text-[#fbdfe3]" : "bg-white text-ink"}`}>
      <p className="card-title text-2xl">Good {isDark ? "evening" : "morning"}</p>
      <p className="mt-1 text-sm opacity-75">Three things on your list today.</p>
      {[70, 55, 62].map((w) => <div key={w} className="mt-4 h-3 rounded-full bg-current opacity-20" style={{ width: `${w}%` }} />)}
    </div>
  );

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      {face(dark)}
      {wiping && (
        <motion.div
          className="absolute inset-0"
          initial={{ clipPath: "circle(0% at calc(100% - 36px) 36px)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 36px) 36px)" }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => { setDark(!dark); setWiping(false); }}
        >
          {face(!dark)}
        </motion.div>
      )}
      <button
        type="button"
        aria-label="Toggle dark mode"
        aria-pressed={dark}
        disabled={wiping}
        onClick={() => setWiping(true)}
        className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-accent text-lg text-white"
      >
        {dark ? "☀" : "☾"}
      </button>
    </div>
  );
}
