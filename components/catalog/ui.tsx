"use client";

import { useState, type ReactNode } from "react";

// Shared by the demos: a button, and a side-by-side that replays both halves.
export function Btn({ className = "", ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={`pill relative z-10 !px-4 !py-1.5 text-sm ${className}`} {...props} />;
}

export function Compare({ labels = ["Before", "After"], replay = true, children }: {
  labels?: [string, string];
  replay?: boolean;
  children: (after: boolean) => ReactNode;
}) {
  const [run, setRun] = useState(0);
  return (
    <div className="flex h-full w-full flex-col items-center gap-3">
      <div className="grid min-h-0 w-full flex-1 grid-cols-2 gap-3">
        {[false, true].map((after) => (
          <div key={String(after)} className="relative flex min-w-0 items-center justify-center overflow-hidden rounded-xl bg-white/70 pt-6">
            <span className={`absolute left-3 top-2 text-xs font-semibold ${after ? "text-accent" : "text-dim"}`}>{labels[+after]}</span>
            <div key={run} className="flex h-full w-full items-center justify-center p-3">{children(after)}</div>
          </div>
        ))}
      </div>
      {replay && <Btn onClick={() => setRun(run + 1)}>Replay</Btn>}
    </div>
  );
}
