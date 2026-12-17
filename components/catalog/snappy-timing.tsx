"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Compare } from "./ui";

function Menu({ ms }: { ms: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative h-full pt-2">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Options</button>
      <motion.ul
        inert={!open}
        initial={false}
        animate={open ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.92, y: -8 }}
        transition={{ duration: ms / 1000, ease: "easeOut" }}
        className="mt-2 origin-top rounded-lg bg-white p-1 text-sm shadow-lg"
      >
        {["Rename", "Duplicate", "Share"].map((t) => <li key={t} className="px-3 py-1.5">{t}</li>)}
      </motion.ul>
    </div>
  );
}

export default function SnappyTiming() {
  return <Compare labels={["800 ms", "180 ms"]} replay={false}>{(after) => <Menu ms={after ? 180 : 800} />}</Compare>;
}
