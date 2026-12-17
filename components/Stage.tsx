"use client";

import { useEffect, useRef } from "react";

export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const stops = Array.from(document.querySelectorAll<HTMLElement>("[data-pose]"));
    const hero = document.getElementById("home")!;
    const stage = canvas.parentElement!;
    let model: ReturnType<typeof import("./clay/scene").studio> | undefined;
    let disposed = false, frame = 0, last = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0, position = 0, target = 0;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));

    function scroll() {
      const height = innerHeight;
      const markers = stops.map(el => el.getBoundingClientRect().top + scrollY);
      markers[0] = 0;
      for (let i=1; i<markers.length; i++) {
        if (stops[i].tagName === "LI") markers[i] -= height*.3;
      }
      let i=0;
      while(i < markers.length-1 && markers[i+1] <= scrollY) i++;
      const progress = clamp((scrollY-markers[i])/((markers[i+1]-markers[i]) || 1));
      // Hold the lens steady while the reader is over a timeline entry.
      const t = clamp((progress-.23)/.54);
      target = i + (i === markers.length-1 ? 0 : t*t*(3-2*t));
      const fade = clamp(scrollY/(height*.31));
      hero.style.setProperty("--fade",String(fade));
      hero.inert = fade===1;
      const work = document.getElementById("work")!.getBoundingClientRect();
      // The frosted side panel clears again as the contact section arrives.
      stage.style.setProperty("--rail",String(clamp((scrollY/height-.4)*1.85)*clamp(work.bottom/height)));
      stage.style.setProperty("--fog",String(clamp(1-work.top/height)*clamp(work.bottom/height*1.6)));
    }

    // Each sticker on the hero portrait is a shortcut to its CV entry.
    function sticker(e: MouseEvent) {
      if (!model || position>.05 || (e.target as Element).closest?.("a,button,summary,dialog")) return;
      return model.pick(e.clientX,e.clientY);
    }
    function click(e: MouseEvent) {
      const id = sticker(e);
      if (id) document.querySelector(`li[data-pose="${id}"]`)?.scrollIntoView();
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType==="touch") return;
      hero.style.cursor = sticker(e) ? "pointer" : "";
      targetX = e.clientX / innerWidth * 2 - 1;
      targetY = 1 - e.clientY / innerHeight * 2;
    }
    function reset() { targetX = targetY = 0; }
    function draw(now: number) {
      if (!model || disposed) return;
      frame = requestAnimationFrame(draw);
      const dt = now - last;
      const moving = Math.abs(target-position) > .001 || Math.abs(x-targetX)+Math.abs(y-targetY) > .005;
      if (dt < (moving ? 32 : 81)) return;
      last = now;
      const delta = Math.min(dt,.1*1000);
      position += (target-position)*(1-Math.exp(-delta*.009));
      x += (targetX-x)*(1-Math.exp(-delta*.011));
      y += (targetY-y)*(1-Math.exp(-delta*.011));
      const i = Math.floor(position);
      model.render(stops[i].dataset.pose!,stops[Math.min(i+1,stops.length-1)].dataset.pose!,position-i,x,y,now/1000);
      canvas.style.opacity="1";
      hero.dataset.live="";
    }
    function resize() {
      model?.resize();
      scroll();
    }
    function stop() {
      cancelAnimationFrame(frame);
      canvas.style.opacity="0";
      delete hero.dataset.live;
      model?.dispose();
      model=undefined;
    }
    async function start() {
      stop();
      if (media.matches || !canvas.getContext("webgl2", {alpha:true})) return;
      try {
        const {studio} = await import("./clay/scene");
        if (disposed || media.matches || model) return;
        model = studio(canvas);
        position = target;
        frame = requestAnimationFrame(draw);
      } catch (error) {
        stop();
        console.warn("Clay scene unavailable. Using the still render.",error);
      }
    }
    function lost(event: Event) { event.preventDefault(); stop(); }
    scroll();
    start();
    const observer = new ResizeObserver(scroll);
    observer.observe(document.body);
    window.addEventListener("pointermove",pointer);
    hero.addEventListener("click",click);
    window.addEventListener("blur",reset);
    document.documentElement.addEventListener("pointerleave",reset);
    window.addEventListener("scroll",scroll,{passive:true});
    window.addEventListener("resize",resize);
    canvas.addEventListener("webglcontextlost",lost);
    canvas.addEventListener("webglcontextrestored",start);
    media.addEventListener("change",start);
    return ()=>{
      disposed=true;
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove",pointer);
      hero.removeEventListener("click",click);
      window.removeEventListener("blur",reset);
      document.documentElement.removeEventListener("pointerleave",reset);
      window.removeEventListener("scroll",scroll);
      window.removeEventListener("resize",resize);
      canvas.removeEventListener("webglcontextlost",lost);
      canvas.removeEventListener("webglcontextrestored",start);
      media.removeEventListener("change",start);
    };
  },[]);

  return (
    <div aria-hidden className="scene">
      <canvas ref={ref} />
      <div className="glass" />
    </div>
  );
}
