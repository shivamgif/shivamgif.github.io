import type { Dict } from "@/lib/i18n";

// Full-height opening over the fixed avatar stage; text sits low and centred so the face stays clear.
export function Hero({ dict }: { dict: Dict }) {
  return (
    <section
      data-pose="hero"
      className="pointer-events-none flex min-h-[100svh] flex-col items-center justify-end px-6 pb-[4vh] text-center"
    >
      <div className="fade-down [text-shadow:0_4px_40px_rgb(0_0_0/.6)]">
        <p className="meta mb-3 tracking-[.42em]">{dict.hero.role}</p>
        <h1 className="text-4xl font-black leading-[.95] text-[var(--color-paper)] md:text-6xl lg:text-7xl">
          {dict.hero.name}
        </h1>
        <p className="mx-auto mt-5 w-fit max-w-xl border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-4 py-2 text-base font-black leading-tight text-[var(--color-ink)] shadow-[6px_6px_0_var(--color-accent)] md:text-lg">
          {dict.hero.tagline}
        </p>
      </div>
      <div className="meta mt-[3vh] flex flex-col items-center gap-2.5 text-[10px] tracking-[.32em]">
        {dict.hero.scroll}
        <span className="relative h-11 w-px overflow-hidden bg-[linear-gradient(rgb(255_249_223/.3),rgb(255_249_223/.04))]">
          <span className="cue-dot absolute left-1/2 top-0 -ml-[1.5px] h-[9px] w-[3px] rounded-sm bg-[var(--color-yellow)] shadow-[0_0_6px_var(--color-yellow)]" />
        </span>
      </div>
    </section>
  );
}
