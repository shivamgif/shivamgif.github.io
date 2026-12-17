"use client";

import { motion } from "framer-motion";
import { Compare } from "./ui";

export default function ExaggeratedFeedback() {
  return (
    <Compare labels={["Easy to miss", "Impossible to miss"]}>
      {(after) => (
        <motion.div
          className="w-32 rounded-lg border-2 bg-white px-3 py-2"
          initial={{ borderColor: "#d9c5cd" }}
          animate={after
            ? { x: [0, -16, 14, -10, 7, -3, 0], rotate: [0, -3, 3, -2, 1, 0, 0], scale: [1, 1.08, 1.08, 1.05, 1.02, 1, 1], borderColor: "#b01248", boxShadow: "0 0 0 6px rgb(176 18 72 / .18)" }
            : { x: [0, -1, 1, 0], borderColor: "#c98a9e" }}
          transition={{ delay: 0.5, duration: after ? 0.55 : 0.2 }}
        >
          <p className="tracking-widest">••••••</p>
          <p className="text-xs font-semibold text-accent">Wrong password</p>
        </motion.div>
      )}
    </Compare>
  );
}
