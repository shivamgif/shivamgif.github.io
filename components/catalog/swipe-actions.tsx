"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useState } from "react";

const OPEN = -148;

function Row({ name, note }: { name: string; note: string }) {
  const x = useMotionValue(0);
  const width = useTransform(x, (v) => Math.max(0, -v));
  const [state, setState] = useState("");
  const settle = (to: number) => animate(x, to, { type: "spring", stiffness: 420, damping: 34 });
  const act = (label: string) => { setState(label); settle(0); };

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* The actions fill whatever gap the row leaves, so they stretch with the finger. */}
      <motion.div style={{ width }} className="absolute inset-y-0 right-0 flex overflow-hidden text-sm font-semibold text-white">
        <button type="button" onFocus={() => settle(OPEN)} onClick={() => act("Archived")} className="min-w-0 flex-1 bg-[#17478b]">Archive</button>
        <button type="button" onFocus={() => settle(OPEN)} onClick={() => act("Deleted")} className="min-w-0 flex-1 bg-accent">Delete</button>
      </motion.div>
      <motion.div
        drag="x"
        style={{ x }}
        dragConstraints={{ left: OPEN, right: 0 }}
        dragElastic={{ left: 0.35, right: 0 }}
        dragMomentum={false}
        onDragEnd={(_, info) => settle(info.offset.x + info.velocity.x * 0.1 < -40 ? OPEN : 0)}
        className="relative cursor-grab touch-pan-y select-none bg-white px-4 py-3 active:cursor-grabbing"
      >
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-sm text-dim">{state || note}</p>
      </motion.div>
    </div>
  );
}

export default function SwipeActions() {
  return (
    <div className="w-72 max-w-full space-y-2">
      <Row name="Lab meeting" note="Swipe me to the left" />
      <Row name="Thesis feedback" note="Two comments on chapter 3" />
      <Row name="Train tickets" note="Aachen to Cologne" />
    </div>
  );
}
