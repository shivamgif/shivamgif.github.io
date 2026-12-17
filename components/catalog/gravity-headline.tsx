"use client";

import { useEffect, useRef, useState } from "react";
import { Btn } from "./ui";

type Body = { el: HTMLElement; x: number; y: number; vx: number; vy: number; a: number; va: number; held: boolean };

// ponytail: letters bounce off the walls, not off each other. Use matter-js if they must pile up.
export default function GravityHeadline({ text = "GRAVITY" }: { text?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [falling, setFalling] = useState(false);

  useEffect(() => {
    if (!falling) return;
    const box = stage.current!;
    const letters = [...box.querySelectorAll<HTMLElement>("[data-letter]")];
    const bodies: Body[] = letters.map((el, i) => ({ el, x: 0, y: 0, vx: (i - 3) * 22, vy: -80 - (i % 3) * 70, a: 0, va: (i % 2 ? 1 : -1) * 90, held: false }));
    let frame = 0, last = performance.now();

    function tick(now: number) {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      for (const b of bodies) {
        const left = -b.el.offsetLeft, right = box.clientWidth - b.el.offsetLeft - b.el.offsetWidth;
        const top = -b.el.offsetTop, floor = box.clientHeight - b.el.offsetTop - b.el.offsetHeight;
        if (!b.held) {
          b.vy += 1900 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.a += b.va * dt;
          if (b.y > floor) { b.y = floor; b.vy *= -0.52; b.vx *= 0.86; b.va *= 0.6; if (Math.abs(b.vy) < 40) b.vy = 0; }
          if (b.y < top) { b.y = top; b.vy = Math.abs(b.vy) * 0.5; }
          if (b.x < left || b.x > right) { b.x = b.x < left ? left : right; b.vx *= -0.6; b.va *= -1; }
        }
        b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.a}deg)`;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    const off = new AbortController();
    for (const b of bodies) {
      let t = 0;
      b.el.addEventListener("pointerdown", (e) => { b.held = true; b.vx = b.vy = 0; t = e.timeStamp; b.el.setPointerCapture(e.pointerId); }, off);
      b.el.addEventListener("pointermove", (e) => {
        if (!b.held) return;
        const dt = Math.max(8, e.timeStamp - t) / 1000;
        t = e.timeStamp;
        b.x += e.movementX;
        b.y += e.movementY;
        // Smoothed pointer speed becomes the throw.
        b.vx = b.vx * 0.6 + (e.movementX / dt) * 0.4;
        b.vy = b.vy * 0.6 + (e.movementY / dt) * 0.4;
        b.va = b.vx * 0.5;
      }, off);
      const drop = () => { b.held = false; };
      b.el.addEventListener("pointerup", drop, off);
      b.el.addEventListener("pointercancel", drop, off);
    }
    return () => {
      off.abort();
      cancelAnimationFrame(frame);
      for (const el of letters) el.style.transform = "";
    };
  }, [falling]);

  return (
    <div ref={stage} className="relative flex h-full w-full flex-col items-center overflow-hidden rounded-xl bg-white/70 pt-5">
      <Btn onClick={() => setFalling(!falling)}>{falling ? "Reset" : "Drop it"}</Btn>
      <p aria-label={text} className="section-heading mt-5 flex !text-[clamp(38px,5vw,60px)]">
        {[...text].map((c, i) => <span key={i} data-letter aria-hidden className={`select-none ${falling ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}>{c}</span>)}
      </p>
    </div>
  );
}
