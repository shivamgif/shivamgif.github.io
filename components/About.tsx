"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

// Centred handwritten title + body; it blurs and drifts up as it scrolls away.
export function About({ heading, body }: { heading: string; body: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.35", "end start"] });
  const filter = useTransform(scrollYProgress, [0.35, 0.8], ["blur(0px)", "blur(16px)"]);
  const opacity = useTransform(scrollYProgress, [0.35, 0.8], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -80]);

  return (
    <section id="about" data-pose="about" className="flex min-h-[110vh] items-center justify-center px-6 sm:justify-start sm:pl-[10vw]">
      <motion.div ref={ref} style={{ filter, opacity, y }} className="max-w-[min(560px,88vw)] text-center sm:text-left [text-shadow:0_2px_24px_rgb(0_0_0/.7)]">
        <h2 className="mb-4 font-[family-name:var(--font-hand)] text-5xl leading-none text-[var(--color-yellow)] md:text-7xl">
          {heading}
        </h2>
        <p className="text-lg leading-snug text-[var(--color-paper)] md:text-xl">{body}</p>
      </motion.div>
    </section>
  );
}
