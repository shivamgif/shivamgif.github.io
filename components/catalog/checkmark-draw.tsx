"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

export default function CheckmarkDraw() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <svg key={run} viewBox="0 0 100 100" role="img" aria-label="Done" className="size-32 fill-none stroke-accent" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <motion.circle cx="50" cy="50" r="43" transform="rotate(-90 50 50)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.55, ease: "easeInOut" }} />
        <motion.path d="M30 52l14 14 27-31" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.5, duration: 0.3, ease: "easeOut", opacity: { delay: 0.5, duration: 0.01 } }} />
      </svg>
      <Btn onClick={() => setRun(run + 1)}>Draw again</Btn>
    </div>
  );
}
