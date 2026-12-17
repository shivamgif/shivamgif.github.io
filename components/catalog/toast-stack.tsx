"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Btn } from "./ui";

const messages = ["Draft saved", "Build passed", "New comment", "Deploy finished"];

export default function ToastStack() {
  const [toasts, setToasts] = useState([2, 1, 0]);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative h-full w-full">
      <div className="flex justify-center gap-2">
        <Btn onClick={() => setToasts([toasts.length ? toasts[0] + 1 : 0, ...toasts].slice(0, 4))}>Notify</Btn>
        <Btn aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Collapse" : "Expand"}</Btn>
      </div>
      <div
        role="status"
        className="absolute bottom-0 left-1/2 h-48 w-64 -translate-x-1/2"
        onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      >
        <AnimatePresence>
          {toasts.map((id, i) => (
            <motion.div
              key={id}
              className="absolute inset-x-0 bottom-1 flex h-11 items-center justify-between rounded-xl bg-white px-4 text-sm font-semibold shadow-lg"
              style={{ zIndex: 10 - i }}
              initial={{ y: 60, opacity: 0 }}
              animate={open ? { y: -i * 49, scale: 1, opacity: 1 } : { y: -i * 10, scale: 1 - i * 0.06, opacity: i > 2 ? 0 : 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            >
              {messages[id % messages.length]}
              <button type="button" aria-label="Dismiss" onClick={() => setToasts(toasts.filter((t) => t !== id))}>✕</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
