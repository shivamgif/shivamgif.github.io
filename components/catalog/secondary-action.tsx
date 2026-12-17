"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Compare } from "./ui";

function Like({ fancy }: { fancy: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" aria-label="Like" aria-pressed={on} onClick={() => setOn(!on)} className="relative grid size-20 place-items-center text-5xl">
      <motion.span animate={fancy && on ? { scale: [0.6, 1.25, 1] } : { scale: 1 }} className={on ? "text-accent" : "text-dim"}>{on ? "♥" : "♡"}</motion.span>
      {fancy && on && Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.i
            key={i}
            className="absolute size-2 rounded-full"
            style={{ background: i % 2 ? "#ffcf33" : "#b01248" }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(a) * 46, y: Math.sin(a) * 46, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        );
      })}
    </button>
  );
}

export default function SecondaryAction() {
  return <Compare labels={["Tap: only fills", "Tap: with sparks"]} replay={false}>{(after) => <Like fancy={after} />}</Compare>;
}
