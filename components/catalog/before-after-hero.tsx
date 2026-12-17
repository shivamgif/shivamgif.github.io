"use client";

import { useState } from "react";

// A native range input does the dragging, so touch and arrow keys work for free.
export default function BeforeAfterHero() {
  const [at, setAt] = useState(50);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <div className="absolute inset-0 flex flex-col justify-center bg-[#e9e9e9] px-8 font-serif text-[#333]">
        <p className="text-2xl underline">Welcome to our homepage</p>
        <p className="mt-2 text-sm">Best viewed in 800 × 600</p>
      </div>
      <div className="absolute inset-0 flex flex-col justify-center bg-[linear-gradient(120deg,#40122b,#b01248)] px-8 text-white" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
        <p className="card-title text-right text-4xl">Made by hand.</p>
        <p className="mt-2 text-right text-sm">Marble, cut to order</p>
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${at}%` }}>
        <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-lg">↔</span>
      </div>
      <input type="range" aria-label="Reveal the new hero" value={at} onChange={(e) => setAt(+e.target.value)} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}
