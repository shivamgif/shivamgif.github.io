"use client";

import { useState } from "react";
import { Compare } from "./ui";

// Press Start, then hit Save. The clock shows what size and distance cost you.
function Race({ easy }: { easy: boolean }) {
  const [start, setStart] = useState(0);
  const [time, setTime] = useState<number>();
  return (
    <div className="relative h-full w-full">
      <button type="button" onClick={(e) => { setStart(e.timeStamp); setTime(undefined); }} className="absolute left-0 top-3 rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-white">Start</button>
      <button
        type="button"
        disabled={!start}
        onClick={(e) => { setTime(Math.round(e.timeStamp - start)); setStart(0); }}
        className={`absolute rounded-lg bg-accent font-semibold text-white disabled:opacity-40 ${easy ? "left-0 top-14 w-full py-4" : "bottom-1 right-0 px-1 text-[9px]"}`}
      >
        Save
      </button>
      <p aria-live="polite" className="absolute bottom-0 left-0 text-sm font-bold tabular-nums">{time ? `${time} ms` : start ? "Go!" : ""}</p>
    </div>
  );
}

export default function FittsLaw() {
  return <Compare labels={["Small and far", "Big and near"]} replay={false}>{(after) => <Race easy={after} />}</Compare>;
}
