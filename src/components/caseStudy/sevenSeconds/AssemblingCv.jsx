"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

import { TEST_SECONDS } from "@/lib/caseStudies/sevenSeconds";
import { SmallMotion } from "../motionKit";
import { CountdownRing, Wordmark, creamClass } from "./brand";

const GREEN = "#1b4d3e";
const COPPER = "#c4783a";
const SOFT = "#a9bcb3";
const FAINT = "#dfe3dc";

// The sheet's pieces, placed in percent of it (measured from the reading side), and
// where each one lies before it flies home: pixels across and down, and a turn.
const PIECES = [
  { top: 10, start: 10, width: 44, height: 4.4, colour: COPPER, from: [130, 210, -28] },
  { top: 17.5, start: 10, width: 30, height: 2.2, colour: FAINT, from: [-120, 60, 24] },
  { top: 8, start: 73, width: 17, height: 14, photo: true, from: [-190, 150, -34] },
  { top: 27, start: 10, width: 80, height: 0.6, colour: SOFT, from: [60, 170, 38] },
  { top: 33, start: 10, width: 28, height: 3.2, colour: GREEN, from: [170, -90, 31] },
  { top: 40, start: 10, width: 76, height: 2.2, colour: FAINT, from: [-70, 130, -22] },
  { top: 45, start: 10, width: 60, height: 2.2, colour: FAINT, from: [90, -120, 47] },
  { top: 54, start: 10, width: 34, height: 3.2, colour: COPPER, from: [-90, -170, -40] },
  { top: 61, start: 10, width: 70, height: 2.2, colour: FAINT, from: [110, 60, 18] },
  { top: 66, start: 10, width: 54, height: 2.2, colour: FAINT, from: [-150, -60, -52] },
  { top: 75, start: 10, width: 25, height: 3.2, colour: GREEN, from: [120, -200, 26] },
  { top: 82, start: 10, width: 46, height: 2.2, colour: FAINT, from: [-60, -230, -18] },
];

/** The chips around the sheet, each appearing with the second that earns it. */
const CHIPS = [
  { id: "ats", left: 4, className: "end-[3%] top-[36%]" },
  { id: "digits", left: 2, className: "start-[3%] top-[58%]" },
  { id: "invented", left: 0, className: "bottom-[7%] end-[6%]" },
];

/** The product in one picture: a messy CV puts itself in order while seven seconds count down. */
export default function AssemblingCv({ copy, isRtl }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [run, setRun] = useState({ id: 0, left: TEST_SECONDS });
  const done = run.left === 0;

  useEffect(() => {
    if (!seen || done) return undefined;
    const timer = window.setTimeout(() => setRun((now) => ({ ...now, left: now.left - 1 })), 1000);
    return () => window.clearTimeout(timer);
  }, [seen, done, run]);

  // The sheet leans towards the pointer.
  const rotateX = useSpring(useMotionValue(0), { stiffness: 120, damping: 16 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 120, damping: 16 });
  const lean = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 22);
    rotateX.set(((event.clientY - box.top) / box.height - 0.5) * -16);
  };
  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={lean}
      onPointerLeave={settle}
      className={`relative aspect-[10/11] max-h-[41rem] w-full overflow-hidden rounded-3xl shadow-[0_30px_90px_rgb(var(--accent-cyan-rgb)/0.16)] [perspective:1200px] ${creamClass}`}
    >
      <Corners />
      <p className="sr-only">{copy.sceneAlt}</p>
      <motion.div
        initial={{ opacity: 0, scale: 1.5, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 17, delay: 0.35 }}
        className="absolute inset-x-0 top-[7%] mx-auto w-[46%]"
      >
        <Wordmark alt={copy.wordmarkAlt} />
      </motion.div>

      <motion.div aria-hidden="true" style={{ rotateX, rotateY }} className="absolute inset-x-0 bottom-[6%] mx-auto h-[64%] w-fit [transform-style:preserve-3d] [aspect-ratio:3/4]">
        <span className="absolute inset-0 rounded-lg border-2 border-[#1b4d3e] bg-[#fffefa] shadow-[0_24px_50px_rgb(31_31_28/0.25)]" />
        <span key={run.id} className="absolute inset-0 [transform-style:preserve-3d]">
          {PIECES.map((piece, index) => (
            <Piece key={index} piece={piece} index={index} playing={seen} isRtl={isRtl} />
          ))}
        </span>
        <motion.span
          initial={false}
          animate={{ scale: done ? 1 : 0, rotate: done ? 0 : -90 }}
          transition={{ type: "spring", stiffness: 300, damping: 14, delay: done ? 0.1 : 0 }}
          className="absolute bottom-[5%] end-[8%] grid h-[11%] w-auto place-items-center rounded-full bg-[#c4783a] text-white [aspect-ratio:1]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3/5 w-3/5">
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        </motion.span>
      </motion.div>

      <SmallMotion>
        <span aria-hidden="true" className="absolute end-[6%] top-[5%]">
          <CountdownRing left={run.left} className="h-16 w-16 sm:h-20 sm:w-20" />
        </span>
        {CHIPS.map(({ id, left, className }) => (
          <motion.span
            key={id}
            initial={false}
            animate={run.left <= left ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.6, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className={`absolute flex items-center gap-2 rounded-full bg-[#fffefa] px-3 py-1.5 text-xs font-bold text-[#1b4d3e] shadow-[0_8px_22px_rgb(31_31_28/0.18)] sm:text-sm ${className}`}
          >
            <span className="h-2 w-2 rounded-full bg-[#c4783a]" />
            {copy.chips[id]}
          </motion.span>
        ))}
      </SmallMotion>

      <button
        type="button"
        onClick={() => setRun((now) => ({ id: now.id + 1, left: TEST_SECONDS }))}
        aria-hidden={!done}
        tabIndex={done ? 0 : -1}
        className={`absolute bottom-[5%] start-[5%] inline-flex items-center gap-2 rounded-full bg-[#1b4d3e] px-4 py-2 text-sm font-bold text-white transition-all duration-300 hover:bg-[#0f1f1a] active:scale-95 ${done ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5" />
        </svg>
        {copy.replay}
      </button>
    </div>
  );
}

function Piece({ piece, index, playing, isRtl }) {
  const [x, y, rotate] = piece.from;
  return (
    <motion.span
      initial={{ x: isRtl ? -x : x, y, rotate, z: 40 + index * 9, opacity: 0.95 }}
      animate={playing ? { x: 0, y: 0, rotate: 0, z: 1, opacity: 1 } : undefined}
      // The last piece lands just before the seventh second ends.
      transition={{ type: "spring", stiffness: 95, damping: 13, delay: 0.7 + index * 0.49 }}
      style={{ top: `${piece.top}%`, insetInlineStart: `${piece.start}%`, width: `${piece.width}%`, height: `${piece.height}%`, backgroundColor: piece.colour }}
      className={`absolute shadow-[0_6px_14px_rgb(31_31_28/0.12)] ${piece.photo ? "grid place-items-center rounded border-2 border-[#1b4d3e] bg-[#fffefa]" : "rounded-full"}`}
    >
      {piece.photo && (
        <svg viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth="1.8" className="h-4/5 w-4/5">
          <circle cx="12" cy="9" r="4" />
          <path d="M4 22c0-5 3.5-7.5 8-7.5s8 2.5 8 7.5" />
        </svg>
      )}
    </motion.span>
  );
}

/** The copper corner marks of the app's own home page. */
function Corners() {
  const mark = "absolute h-5 w-5 border-[#c4783a]";
  return (
    <span aria-hidden="true" className="absolute inset-4">
      <span className={`${mark} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${mark} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${mark} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${mark} bottom-0 right-0 border-b-2 border-r-2`} />
    </span>
  );
}
