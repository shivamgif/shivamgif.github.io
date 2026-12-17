"use client";

// The hidden page is masked by a radial gradient that follows two CSS variables.
export default function SpotlightReveal() {
  return (
    <div
      className="relative h-full w-full touch-pan-y overflow-hidden rounded-xl [--x:36%] [--y:48%]"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
      }}
    >
      <div className="absolute inset-0 flex flex-col justify-center bg-ink px-8 text-blush">
        <p className="card-title text-4xl">Nothing to see here</p>
        <p className="mt-2 text-sm">Just an ordinary page. Move along.</p>
      </div>
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col justify-center bg-[#ffcf33] px-8 text-ink"
        style={{ maskImage: "radial-gradient(circle 84px at var(--x) var(--y), #000 72%, transparent)" }}
      >
        <p className="card-title text-4xl">You found the secret</p>
        <p className="mt-2 text-sm">The code word is “stubbornness”.</p>
      </div>
    </div>
  );
}
