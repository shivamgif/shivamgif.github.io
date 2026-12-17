"use client";

import { useEffect, useRef } from "react";

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// A dithered sphere. Scrolling throws each dot outward and stretches it into a streak.
export default function DitherExplosion() {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const scroller = box.current!, canvas = ref.current!, ctx = canvas.getContext("2d")!;
    const size = 64, dots: [number, number, number, number][] = [];
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const x = (i / size) * 2 - 1, y = (j / size) * 2 - 1, r = Math.hypot(x, y);
      if (r > 0.95) continue;
      const z = Math.sqrt(1 - r * r);
      const light = Math.max(0.05, -x * 0.5 - y * 0.6 + z * 0.62);
      if (light * 16 > bayer[(j % 4) * 4 + (i % 4)]) dots.push([x, y, 0.5 + Math.random() * 1.8, Math.random()]);
    }
    let frame = 0;
    function draw() {
      const w = canvas.width, h = canvas.height, unit = h * 0.36;
      const t = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      const burst = t * t * 3.4;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#1a0b16";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineWidth = unit / size * 1.5;
      for (const [x, y, speed, hue] of dots) {
        const near = 1 + burst * speed, far = near + burst * speed * 0.45 + 0.004;
        ctx.strokeStyle = t < 0.02 ? "#ffd3de" : `hsl(${325 + hue * 70} 100% ${72 - t * 14}%)`;
        ctx.beginPath();
        ctx.moveTo(w / 2 + x * near * unit, h / 2 + y * near * unit);
        ctx.lineTo(w / 2 + x * far * unit, h / 2 + y * far * unit);
        ctx.stroke();
      }
    }
    const queue = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      queue();
    });
    resize.observe(canvas);
    scroller.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener("scroll", queue);
    };
  }, []);

  return (
    <div ref={box} tabIndex={0} aria-label="Scroll to burst the image" className="h-full w-full overflow-y-auto rounded-xl bg-[#1a0b16]">
      <div className="h-[400%]">
        <canvas ref={ref} className="sticky top-0 block h-1/4 w-full" />
      </div>
    </div>
  );
}
