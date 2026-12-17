"use client";

import { useState } from "react";
import { Compare } from "./ui";

// The ::after box catches the click, so the icon can stay small.
function Close({ big }: { big: boolean }) {
  const [hits, setHits] = useState(0);
  return (
    <div className="flex flex-col items-center gap-6">
      <button
        type="button"
        aria-label="Close"
        onClick={() => setHits(hits + 1)}
        className={`relative grid size-5 place-items-center rounded-full bg-accent text-[10px] text-white after:absolute after:rounded-xl after:border after:border-dashed after:border-accent ${big ? "after:-inset-4 hover:after:bg-accent/15" : "after:inset-0"}`}
      >
        ✕
      </button>
      <p className="text-sm tabular-nums text-dim">{hits} hits</p>
    </div>
  );
}

export default function BiggerHitAreas() {
  return <Compare labels={["20 px target", "52 px target"]} replay={false}>{(after) => <Close big={after} />}</Compare>;
}
