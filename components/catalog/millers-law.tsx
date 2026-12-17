"use client";

import { useState } from "react";

export default function MillersLaw() {
  const [digits, setDigits] = useState("4929081724536610");
  return (
    <label className="block w-72 max-w-full space-y-4">
      <span className="block text-sm font-semibold">Type a long number</span>
      <input
        inputMode="numeric"
        value={digits}
        onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 16))}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 tabular-nums"
      />
      <span className="block text-sm text-dim">The same digits in groups of four</span>
      <output className="flex h-11 gap-2 text-lg font-bold tabular-nums">
        {(digits.match(/.{1,4}/g) ?? []).map((chunk, i) => <span key={i} className="grid flex-1 place-items-center rounded-lg bg-accent text-white">{chunk}</span>)}
      </output>
    </label>
  );
}
