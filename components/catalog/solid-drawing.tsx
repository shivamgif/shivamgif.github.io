"use client";

import { Compare } from "./ui";

function Card({ solid }: { solid: boolean }) {
  return (
    <div
      className="grid h-full w-full touch-pan-y place-items-center [perspective:500px]"
      onPointerMove={(e) => {
        if (!solid) return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
        (e.currentTarget.firstElementChild as HTMLElement).style.transform = `rotateY(${x * 50}deg) rotateX(${-y * 50}deg)`;
      }}
      onPointerLeave={(e) => { (e.currentTarget.firstElementChild as HTMLElement).style.transform = ""; }}
    >
      <div className={`relative grid h-36 w-28 place-items-center rounded-2xl text-white transition-transform duration-200 ease-out [transform-style:preserve-3d] ${solid ? "bg-[linear-gradient(140deg,#e0507f,#8c0c38)] shadow-[0_24px_30px_-12px_rgb(64_18_43/.5)] [transform:rotateY(-16deg)_rotateX(10deg)]" : "bg-accent"}`}>
        <span className="text-4xl" style={solid ? { transform: "translateZ(42px)", textShadow: "0 10px 10px #40122b66" } : undefined}>★</span>
        <span className="absolute bottom-3 text-sm font-bold" style={solid ? { transform: "translateZ(24px)" } : undefined}>Gold pass</span>
      </div>
    </div>
  );
}

export default function SolidDrawing() {
  return <Compare labels={["Flat", "Hover for depth"]} replay={false}>{(after) => <Card solid={after} />}</Compare>;
}
