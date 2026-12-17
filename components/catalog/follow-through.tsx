"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

// The body stops first. Each tail segment is a looser spring, so it swings on.
export default function FollowThrough() {
  return (
    <Compare labels={["Stops dead", "Tail settles later"]}>
      {(after) => (
        <motion.div className="relative" initial={{ x: -60 }} animate={{ x: 10 }} transition={{ delay: 0.3, duration: 0.4, ease: "easeOut" }}>
          <div className="size-14 rounded-2xl bg-accent" />
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute left-1/2 top-full h-14 w-1.5 origin-top rounded-full bg-ink"
              style={{ marginLeft: (i - 1) * 14 - 3 }}
              initial={{ rotate: 0 }}
              animate={after ? { rotate: [0, 48, -26, 14, -6, 0] } : {}}
              transition={{ delay: 0.3 + i * 0.05, duration: 1.7, times: [0, 0.16, 0.38, 0.6, 0.8, 1] }}
            />
          ))}
        </motion.div>
      )}
    </Compare>
  );
}
