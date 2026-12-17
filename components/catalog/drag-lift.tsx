"use client";

import { Reorder } from "framer-motion";
import { useState } from "react";

export default function DragLift() {
  const [items, setItems] = useState(["Sketch the idea", "Train the model", "Ship the app", "Write it up"]);
  return (
    <Reorder.Group axis="y" values={items} onReorder={setItems} className="w-64 space-y-2">
      {items.map((item) => (
        <Reorder.Item
          key={item}
          value={item}
          className="relative flex cursor-grab touch-none select-none justify-between rounded-xl bg-white px-4 py-3 text-sm font-semibold active:cursor-grabbing"
          style={{ boxShadow: "0 1px 3px rgb(64 18 43 / .2)" }}
          whileDrag={{ scale: 1.06, rotate: -1.5, boxShadow: "0 22px 34px -8px rgb(64 18 43 / .4)" }}
        >
          {item}<span aria-hidden className="text-dim">⠿</span>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
