"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { TEST_SECONDS } from "@/lib/caseStudies/sevenSeconds";

// Seven Seconds has its own look: dark green ink and copper on cream paper.

/** The app's dotted cream background. */
export const creamClass =
  "bg-[#f3efe6] text-[#1f1f1c] [background-image:radial-gradient(rgb(27_77_62/0.13)_1px,transparent_1.4px)] [background-size:22px_22px]";

/** A sheet of paper lying on it. */
export const paperClass = "rounded-lg bg-[#fffefa] text-[#1f1f1c] shadow-[0_22px_50px_rgb(31_31_28/0.22)]";

/** The logo: its name in Arabic on a tilted copper band. */
export function Wordmark({ alt, className = "" }) {
  return (
    <span className={`relative block ${className}`}>
      <span aria-hidden="true" className="absolute inset-x-[-4%] bottom-[26%] top-[30%] -rotate-[5deg] rounded-[6%/14%] bg-[#c4783a]" />
      <Image src="/case-studies/cv-builder/wordmark.webp" alt={alt} width={640} height={257} loading="eager" className="relative h-auto w-full" />
    </span>
  );
}

/** The ring that empties as the seconds pass, then shows a tick. */
export function CountdownRing({ left, className = "h-20 w-20" }) {
  const done = left === 0;
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-full bg-[#fffefa] text-[#1b4d3e] shadow-[0_10px_26px_rgb(31_31_28/0.2)] ${className}`}>
      <svg viewBox="0 0 100 100" fill="none" strokeWidth="7" strokeLinecap="round" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r="41" stroke="#e4dccc" />
        <motion.circle
          cx="50"
          cy="50"
          r="41"
          stroke={done ? "#1b4d3e" : "#c4783a"}
          initial={false}
          // Each second drains one seventh, so the ring moves without stopping.
          animate={{ pathLength: done ? 1 : Math.max(0.001, (left - 1) / TEST_SECONDS) }}
          transition={{ duration: done ? 0.4 : 1, ease: done ? "easeOut" : "linear" }}
        />
      </svg>
      {done ? (
        <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="relative h-2/5 w-2/5" aria-hidden="true">
          <path d="M5 12.5 10 17.5 19 7" />
        </motion.svg>
      ) : (
        <motion.span key={left} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }} className="relative text-3xl font-bold tabular-nums">
          {left}
        </motion.span>
      )}
    </span>
  );
}
