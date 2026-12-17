"use client";

import { useState } from "react";
import { Compare } from "./ui";

const actions = ["Save", "Share", "Print", "Export", "Rename", "Move", "Copy", "Tag", "Lock", "Merge", "Archive", "Split"];

function Choices({ few }: { few: boolean }) {
  const [more, setMore] = useState(false);
  const shown = few && !more ? actions.slice(0, 2) : actions;
  return (
    <div className={`grid w-full gap-1 ${few && !more ? "max-w-28" : "grid-cols-2"}`}>
      {shown.map((a) => <button key={a} type="button" className={`rounded-md py-1 text-xs font-semibold ${few && a === "Save" ? "bg-accent text-white" : "bg-blush"} ${few && !more ? "!py-2.5 !text-sm" : ""}`}>{a}</button>)}
      {few && <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="rounded-md py-1 text-xs underline">{more ? "Less" : "More…"}</button>}
    </div>
  );
}

export default function HicksLaw() {
  return <Compare labels={["Twelve choices", "Two, then more"]} replay={false}>{(after) => <Choices few={after} />}</Compare>;
}
