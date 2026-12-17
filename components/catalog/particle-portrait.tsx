"use client";

import { useEffect, useRef } from "react";

// Every few pixels of the photo become a point. Brightness sets its depth.
export default function ParticlePortrait({ src = "/myphoto.webp" }: { src?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    const points: [number, number, number, string][] = [];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, tx = 0, ty = 0, x = 0, y = 0;
    const image = new Image();

    function draw(time: number) {
      const w = canvas.width, h = canvas.height, unit = h / 190;
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      const yaw = x * 0.7 + (still ? 0 : Math.sin(time / 1600) * 0.12), pitch = y * 0.4;
      ctx.clearRect(0, 0, w, h);
      for (const [px, py, pz, color] of points) {
        const rx = px * Math.cos(yaw) + pz * Math.sin(yaw);
        const rz = pz * Math.cos(yaw) - px * Math.sin(yaw);
        const ry = py * Math.cos(pitch) - rz * Math.sin(pitch);
        const zoom = 260 / (260 - rz);
        ctx.fillStyle = color;
        ctx.fillRect(w / 2 + rx * unit * zoom, h / 2 + ry * unit * zoom, unit * zoom * 1.25, unit * zoom * 1.25);
      }
      frame = requestAnimationFrame(draw);
    }

    image.onload = () => {
      const w = 110, h = Math.round((w * image.height) / image.width);
      const sample = document.createElement("canvas");
      sample.width = w;
      sample.height = h;
      const pen = sample.getContext("2d", { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0, w, h);
      const { data } = pen.getImageData(0, 0, w, h);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 140) continue;
        const n = i / 4, light = (data[i] + data[i + 1] + data[i + 2]) / 765;
        const tint = `rgb(${64 + light * 176} ${18 + light * 170} ${43 + light * 165})`;
        points.push([((n % w) - w / 2) * 1.65, (Math.floor(n / w) - h / 2) * 1.65 + 66, light * 46 - 20, tint]);
      }
      frame = requestAnimationFrame(draw);
    };
    image.src = src;

    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
    });
    resize.observe(canvas);
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      tx = ((e.clientX - box.left) / box.width) * 2 - 1;
      ty = ((e.clientY - box.top) / box.height) * 2 - 1;
    };
    const leave = () => { tx = ty = 0; };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [src]);

  return <canvas ref={ref} role="img" aria-label="Portrait made of points" className="h-full w-full rounded-xl bg-white/70" />;
}
