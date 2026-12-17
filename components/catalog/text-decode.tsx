"use client";

import { useEffect, useState } from "react";
import { Btn } from "./ui";

const glyphs = "ABCDEFGHKLMNPRSTXYZ#%&/<>*+=";
const lines = ["Signal acquired", "Decoding thought", "Hello, Aachen"];

export default function TextDecode() {
  const [line, setLine] = useState(0);
  const target = lines[line % lines.length];
  const [text, setText] = useState(target);

  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => {
      step += 0.5;
      setText([...target].map((c, i) =>
        c === " " || i < step ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join(""));
      if (step >= target.length) clearInterval(timer);
    }, 35);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <div className="flex flex-col items-center gap-6">
      <p aria-label={target} className="font-mono text-2xl font-bold sm:text-3xl">{text}</p>
      <Btn onClick={() => setLine(line + 1)}>Next line</Btn>
    </div>
  );
}
