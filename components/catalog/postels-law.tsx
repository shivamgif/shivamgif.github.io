"use client";

import { useState } from "react";

// Accepts German numbers however people write them and returns one clean format.
export function cleanPhone(input: string) {
  const raw = input.replace(/\(0\)/, "").replace(/[^\d+]/g, "");
  const full = raw.startsWith("+") ? raw : raw.startsWith("00") ? `+${raw.slice(2)}` : raw.startsWith("0") ? `+49${raw.slice(1)}` : `+49${raw}`;
  return /^\+[1-9]\d{7,14}$/.test(full) ? full : null;
}

const samples = ["0241 / 80-12345", "+49 (0)241 8012345", "0049.241.8012345"];

export default function PostelsLaw() {
  const [value, setValue] = useState(samples[0]);
  const clean = cleanPhone(value);
  return (
    <div className="w-72 max-w-full space-y-3">
      <label className="block text-sm font-semibold">
        Phone, any format
        <input type="tel" value={value} onChange={(e) => setValue(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 font-normal" />
      </label>
      <div className="flex flex-wrap gap-1">
        {samples.map((s) => <button key={s} type="button" onClick={() => setValue(s)} className="chip">{s}</button>)}
      </div>
      <output className={`block rounded-lg px-3 py-2 font-bold tabular-nums ${clean ? "bg-accent text-white" : "bg-white text-dim"}`}>{clean ?? "Keep typing…"}</output>
    </div>
  );
}
