"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Btn } from "./ui";

const alphabet = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const words = ["WEBSITES", "ROBOTS", "MODELS", "GAMES"];

const half = "absolute inset-x-0 h-1/2 overflow-hidden bg-[#2a1522]";
const Glyph = ({ c, low }: { c: string; low?: boolean }) => (
  <span className={`absolute inset-x-0 grid h-[200%] place-items-center ${low ? "bottom-0" : "top-0"}`}>{c}</span>
);

// The old top half falls away, then the new bottom half lands.
function Flap({ from, to }: { from: string; to: string }) {
  return (
    <span className="relative h-12 w-8 text-2xl font-bold text-[#ffe9b8] [perspective:240px] sm:h-14 sm:w-9">
      <span className={`${half} top-0 rounded-t-md`}><Glyph c={to} /></span>
      <span className={`${half} bottom-0 rounded-b-md`}><Glyph c={from} low /></span>
      <motion.span key={`a${to}`} className={`${half} top-0 origin-bottom rounded-t-md`} initial={{ rotateX: 0 }} animate={{ rotateX: -90 }} transition={{ duration: 0.035, ease: "easeIn" }}><Glyph c={from} /></motion.span>
      <motion.span key={`b${to}`} className={`${half} bottom-0 origin-top rounded-b-md`} initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.035, duration: 0.035, ease: "easeOut" }}><Glyph c={to} low /></motion.span>
      <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
    </span>
  );
}

export default function SplitFlap() {
  const [word, setWord] = useState(0);
  const target = words[word % words.length].padEnd(8);
  const [shown, setShown] = useState({ from: target, to: target });

  useEffect(() => {
    const timer = setInterval(() => {
      setShown(({ to }) => {
        if (to === target) { clearInterval(timer); return { from: to, to }; }
        // Every cell steps through the alphabet until it reaches its letter.
        const next = [...to].map((c, i) => c === target[i] ? c : alphabet[(alphabet.indexOf(c) + 1) % alphabet.length]).join("");
        return { from: to, to: next };
      });
    }, 75);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-lg font-bold">We make</p>
      <p aria-label={target.trim()} className="flex gap-1">
        {[...shown.to].map((c, i) => <Flap key={i} from={shown.from[i]} to={c} />)}
      </p>
      <Btn onClick={() => setWord(word + 1)}>Next word</Btn>
    </div>
  );
}
