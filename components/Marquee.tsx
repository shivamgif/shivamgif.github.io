"use client";

export function Marquee({ text, speed = 10 }: { text: string; speed?: number }) {
  // Each half must be wider than the viewport for the -50% loop to be seamless.
  const content = Array(4).fill(text).join(" • ");

  return (
    <div
      aria-hidden="true"
      className="relative flex w-full overflow-hidden border-y-[4px] border-[var(--color-ink)] bg-[var(--color-yellow)] py-3"
    >
      <div
        className="animate-marquee whitespace-nowrap font-mono text-2xl font-black uppercase md:text-4xl text-[var(--color-ink)]"
        style={{ animationDuration: `${speed}s` }}
      >
        <span className="inline-block px-4">{content}</span>
        <span className="inline-block px-4">{content}</span>
      </div>
    </div>
  );
}
