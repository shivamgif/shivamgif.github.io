"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

const all = ["Old draft", "Duplicate photo", "Unused branch", "Expired coupon"];

export default function DeleteCollapse() {
  const [items, setItems] = useState(all);
  return (
    <div className="flex h-full w-64 flex-col">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 54, opacity: 1, rotateX: 0 }}
            exit={{ height: 0, opacity: 0, rotateX: -80 }}
            transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: "top", transformPerspective: 500 }}
            className="overflow-hidden"
          >
            <div className="flex h-[46px] items-center justify-between rounded-xl bg-white px-4 text-sm font-semibold">
              {item}
              <button type="button" aria-label={`Delete ${item}`} className="p-2 text-accent" onClick={() => setItems(items.filter((i) => i !== item))}>✕</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      {items.length < all.length && <Btn className="mx-auto mt-2" onClick={() => setItems(all)}>Restore</Btn>}
    </div>
  );
}
