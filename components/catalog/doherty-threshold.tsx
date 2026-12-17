"use client";

import { useEffect, useRef, useState } from "react";
import { Compare } from "./ui";

// Both saves take 1.6 s. The right one answers straight away and syncs behind the scenes.
function Save({ quick }: { quick: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function save() {
    if (state === "busy") return;
    setState("busy");
    timer.current = setTimeout(() => setState("done"), 1600);
  }
  const saved = state === "done" || (quick && state === "busy");
  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={save} className={`rounded-lg px-5 py-2 text-sm font-semibold text-white ${saved ? "bg-[#247a52]" : "bg-accent"}`}>{saved ? "Saved ✓" : "Save"}</button>
      <p aria-live="polite" className="h-5 text-xs text-dim">{quick && state === "busy" ? "Syncing…" : state === "done" ? "All synced" : ""}</p>
    </div>
  );
}

export default function DohertyThreshold() {
  return <Compare labels={["Silent wait", "Answers at once"]}>{(after) => <Save quick={after} />}</Compare>;
}
