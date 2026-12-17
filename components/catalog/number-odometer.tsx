"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

function Digit({ value }: { value: number }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <motion.span className="block" initial={false} animate={{ y: `${-value}em` }} transition={{ type: "spring", stiffness: 110, damping: 18 }}>
        {Array.from({ length: 10 }, (_, n) => <span key={n} className="block h-[1em] leading-none">{n}</span>)}
      </motion.span>
    </span>
  );
}

export default function NumberOdometer() {
  const [value, setValue] = useState(12840);
  const text = value.toLocaleString("en-US");
  return (
    <div className="flex flex-col items-center gap-6">
      <span className="sr-only" aria-live="polite">{text}</span>
      <div aria-hidden className="flex text-6xl font-bold leading-none tabular-nums">
        {/* Keyed from the right, so the ones column stays the ones column. */}
        {text.split("").map((c, i) => c === "," ? <span key={i - text.length}>,</span> : <Digit key={i - text.length} value={+c} />)}
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => setValue(value + 1)}>+1</Btn>
        <Btn onClick={() => setValue(10000 + Math.floor(Math.random() * 89999))}>Random</Btn>
      </div>
    </div>
  );
}
