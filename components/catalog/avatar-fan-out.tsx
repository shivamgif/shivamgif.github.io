"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const people = [["AK", "#b01248"], ["MJ", "#2f6fed"], ["SR", "#17478b"], ["LT", "#c77700"], ["NP", "#247a52"]];

export default function AvatarFanOut() {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-label="Five teammates"
      aria-expanded={open}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="relative h-28 w-80 max-w-full"
    >
      {people.map(([name, color], i) => {
        const from = i - 2;
        return (
          <motion.span
            key={name}
            className="absolute left-1/2 top-1/2 -ml-7 -mt-7 grid size-14 place-items-center rounded-full border-4 border-white font-bold text-white"
            style={{ background: color, zIndex: 5 - i }}
            animate={open ? { x: from * 62, y: from * from * 5 - 8, rotate: from * 7 } : { x: from * 22, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: Math.abs(from) * 0.025 }}
          >
            {name}
          </motion.span>
        );
      })}
    </button>
  );
}
