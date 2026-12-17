"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

// Only the key poses are written down. The spring fills in the frames between.
const poses = {
  Rest: { x: 0, y: 0, rotate: 0, scale: 1, borderRadius: "16px" },
  Lean: { x: -70, y: 0, rotate: -14, scale: 1, borderRadius: "16px" },
  Leap: { x: 10, y: -44, rotate: 12, scale: 1.2, borderRadius: "40px" },
  Land: { x: 80, y: 16, rotate: 0, scale: 0.85, borderRadius: "12px" },
};
type Pose = keyof typeof poses;

export default function PoseToPose() {
  const [pose, setPose] = useState<Pose>("Rest");
  return (
    <div className="flex h-full flex-col items-center justify-between">
      <div className="grid flex-1 place-items-center">
        <motion.div className="size-20 bg-accent" animate={poses[pose]} transition={{ type: "spring", stiffness: 200, damping: 16 }} />
      </div>
      <div className="flex gap-2">
        {(Object.keys(poses) as Pose[]).map((p) => (
          <Btn key={p} aria-pressed={p === pose} className={p === pose ? "!bg-ink" : ""} onClick={() => setPose(p)}>{p}</Btn>
        ))}
      </div>
    </div>
  );
}
