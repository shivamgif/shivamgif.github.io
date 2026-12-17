"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Btn, Compare } from "./ui";

// Toggle it ten times in a row. The charming one gets old first.
export default function FrequencyOfUse() {
  const [open, setOpen] = useState(true);
  const [uses, setUses] = useState(0);
  return (
    <div className="flex h-full w-full flex-col items-center gap-3">
      <div className="min-h-0 w-full flex-1">
        <Compare labels={["Animates every time", "Instant"]} replay={false}>
          {(after) => (
            <motion.div
              className="w-36 rounded-lg bg-white p-2 text-xs shadow-lg"
              initial={false}
              animate={open ? { opacity: 1, scale: 1, y: 0, rotate: 0 } : { opacity: 0, scale: 0.5, y: 50, rotate: -8 }}
              transition={after ? { duration: 0 } : { type: "spring", duration: 0.9, bounce: 0.45 }}
            >
              <p className="border-b border-line pb-1.5 text-dim">Type a command…</p>
              {["New file", "Go to line", "Settings"].map((t) => <p key={t} className="pt-1.5 font-semibold">{t}</p>)}
            </motion.div>
          )}
        </Compare>
      </div>
      <Btn onClick={() => { setOpen(!open); setUses(uses + 1); }}>Toggle menu ({uses})</Btn>
    </div>
  );
}
