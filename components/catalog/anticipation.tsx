"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

export default function Anticipation() {
  return (
    <Compare labels={["Just goes", "Winds up first"]}>
      {(after) => (
        <motion.div
          className="size-12 rounded-xl bg-accent"
          initial={{ x: -40 }}
          animate={after ? { x: [-40, -58, 45], skewX: [0, 14, -10, 0], scaleX: [1, 0.85, 1.1, 1] } : { x: 45 }}
          transition={after ? { delay: 0.3, duration: 0.8, x: { delay: 0.3, duration: 0.8, times: [0, 0.45, 1], ease: ["easeOut", "backOut"] } } : { delay: 0.3, duration: 0.4 }}
        />
      )}
    </Compare>
  );
}
