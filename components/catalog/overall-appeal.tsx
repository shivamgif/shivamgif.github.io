"use client";

import { Compare } from "./ui";

export default function OverallAppeal() {
  return (
    <Compare labels={["Works", "Cared for"]} replay={false}>
      {(after) => after ? (
        <div className="group w-36 rounded-2xl bg-white p-2 shadow-[0_1px_2px_#40122b22,0_14px_24px_-12px_#40122b55] transition-transform duration-200 hover:-translate-y-1">
          <div className="h-16 overflow-hidden rounded-lg"><div className="h-full bg-[linear-gradient(130deg,#ffcf33,#f0688a)] transition-transform duration-300 group-hover:scale-110" /></div>
          <div className="px-1 pb-1 pt-2">
            <p className="card-title text-lg">Clay mug</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm tabular-nums text-dim">€24.00</span>
              <button type="button" className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-white transition-transform active:scale-90">Add</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-36 border border-[#999] bg-white p-2 text-black">
          <div className="h-16 bg-[#f0b060]" />
          <p>Clay mug</p>
          <p>24</p>
          <button type="button" className="border border-[#777] bg-[#ddd] px-2 text-sm">Add</button>
        </div>
      )}
    </Compare>
  );
}
