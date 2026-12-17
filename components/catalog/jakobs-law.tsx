"use client";

import { Compare } from "./ui";

export default function JakobsLaw() {
  return (
    <Compare labels={["Reinvented", "Familiar"]} replay={false}>
      {(after) => {
        const logo = <b className="text-accent">clay.</b>;
        const search = <span className="min-w-0 flex-1 truncate rounded-full bg-blush px-2 py-1 text-left">⌕ Search</span>;
        const cart = <span aria-label="Cart">🛒</span>;
        const goods = <div className="grid flex-1 grid-cols-2 gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="rounded bg-blush" />)}</div>;
        return (
          <div className="flex h-full max-h-48 w-full max-w-44 flex-col gap-2 rounded-lg bg-white p-2 text-[11px] shadow">
            {after
              ? <><div className="flex items-center gap-1.5">{logo}{search}{cart}</div>{goods}</>
              : <><div className="flex justify-between">{cart}<span>◈ Discover</span></div>{goods}<div className="flex rotate-180 items-center gap-1.5">{search}{logo}</div></>}
          </div>
        );
      }}
    </Compare>
  );
}
