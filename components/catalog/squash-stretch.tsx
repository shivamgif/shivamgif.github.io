"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

const squash = { scaleY: [1.15, 0.6, 1.12, 0.8, 1.04, 1], scaleX: [0.9, 1.35, 0.94, 1.16, 0.98, 1] };

export default function SquashStretch() {
  return (
    <Compare labels={["Stiff", "Squash & stretch"]}>
      {(after) => (
        <motion.div
          className="size-14 origin-bottom self-end rounded-full bg-accent"
          animate={{ y: [-110, 0, -55, 0, -14, 0], ...(after && squash) }}
          transition={{ duration: 1.5, times: [0, 0.28, 0.52, 0.74, 0.87, 1], ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] }}
        />
      )}
    </Compare>
  );
}
