"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { reels, type Entry } from "./registry";

// Demos only exist while on screen, so forty of them never run at once.
function Stage({ Demo }: { Demo: ComponentType }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "80px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="grid h-80 grid-cols-1 grid-rows-1 place-items-center overflow-hidden bg-blush p-4">{near && <Demo />}</div>;
}

export function Catalog({ sources }: { sources: Record<string, string> }) {
  const [query, setQuery] = useState("");
  const [reel, setReel] = useState("all");
  const [code, setCode] = useState<Entry | null>(null);
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const words = query.toLowerCase().split(/\s+/);
  const shown = reels
    .filter((r) => reel === "all" || r.id === reel)
    .map((r) => ({ ...r, entries: r.entries.filter((e) => words.every((w) => `${e.name} ${e.note}`.toLowerCase().includes(w))) }))
    .filter((r) => r.entries.length);

  function open(entry: Entry) {
    setCode(entry);
    setCopied(false);
    dialog.current?.showModal();
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="sticky top-0 z-30 flex flex-wrap items-center gap-2 bg-paper/95 px-[5vw] py-3 backdrop-blur">
        <input type="search" aria-label="Search components" placeholder="Search 40 components" value={query} onChange={(e) => setQuery(e.target.value)} className="h-10 w-full rounded-full border border-line bg-white px-4 sm:w-64" />
        {[["all", "All"], ["transitions", "Transitions"], ["effects", "Effects"], ["principles", "Principles"]].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={reel === id} onClick={() => setReel(id)} className={`h-10 rounded-full px-3.5 text-sm font-semibold sm:px-4 ${reel === id ? "bg-accent text-white" : "hover:bg-blush"}`}>{label}</button>
        ))}
      </div>

      <main className="px-[5vw] pb-24">
        {!shown.length && <p className="py-20 text-center text-dim">Nothing matches “{query}”.</p>}
        {shown.map((r) => (
          <section key={r.id} className="pt-12">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6">
              <h2 className="card-title text-3xl">{r.title}</h2>
              <a href={r.url} target="_blank" rel="noreferrer" className="text-sm text-accent underline underline-offset-4">Reel by @{r.author} ↗</a>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {r.entries.map((e) => (
                <article key={e.id} id={e.id} className="flex scroll-mt-32 flex-col overflow-hidden rounded-2xl border border-line bg-white sm:scroll-mt-20">
                  <Stage Demo={e.Demo} />
                  <div className="flex flex-1 items-start justify-between gap-4 p-5">
                    <div>
                      <h3 className="card-title text-xl"><a href={`#${e.id}`} className="hover:text-accent">{e.name}</a></h3>
                      <p className="mt-1 text-sm text-dim">{e.note}</p>
                    </div>
                    <button type="button" aria-label={`Code for ${e.name}`} onClick={() => open(e)} className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-accent hover:text-accent">Code</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>

      <dialog ref={dialog} aria-label={code?.name} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="m-auto w-[min(900px,94vw)] overflow-hidden rounded-2xl bg-[#26101c] p-0 text-[#fbe9ee]">
        {code && (
          <div className="flex max-h-[86vh] flex-col">
            <div className="flex items-center gap-2 p-4">
              <p className="mr-auto min-w-0 truncate font-mono text-sm">components/catalog/{code.id}.tsx</p>
              <button type="button" className="pill !px-4 !py-1.5 text-sm" onClick={() => navigator.clipboard.writeText(sources[code.id]).then(() => setCopied(true))}>{copied ? "Copied" : "Copy"}</button>
              <button type="button" className="px-3 py-1.5 text-sm font-semibold" onClick={() => dialog.current?.close()}>Close</button>
            </div>
            <pre tabIndex={0} className="overflow-auto px-5 pb-6 font-mono text-[13px] leading-relaxed"><code>{sources[code.id]}</code></pre>
          </div>
        )}
      </dialog>
    </MotionConfig>
  );
}
