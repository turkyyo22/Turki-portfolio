"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

import { PAGES, STORES } from "@/lib/caseStudies/carRental";
import { Reveal, SmallMotion, cardClass, litClass } from "../motionKit";

const STEP_MS = 2600;

/** The pages on one side, Firebase on the other, and the single file everything passes through. */
export default function FirebaseDoor({ copy, isRtl }) {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.4 });
  const [index, setIndex] = useState(1);
  const [chosen, setChosen] = useState(false);
  const page = PAGES[index];

  // It walks through the pages until the visitor picks one.
  useEffect(() => {
    if (!visible || chosen) return undefined;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % PAGES.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [visible, chosen, index]);

  const heading = "mb-3 text-center text-xs font-semibold text-muted sm:text-sm";
  const box = "flex h-12 w-full items-center justify-center rounded-lg border px-1 text-center text-xs font-semibold leading-tight transition-colors duration-500 sm:h-14 sm:text-sm";

  return (
    <Reveal className={cardClass}>
      <SmallMotion>
        <div ref={ref} className="grid grid-cols-[1fr_2rem_4.5rem_2rem_1fr] sm:grid-cols-[1fr_1fr_9rem_1fr_1fr]">
          <p className={heading}>{copy.pagesLabel}</p>
          <span />
          <p className={heading}>{copy.doorLabel}</p>
          <span />
          <p className={heading}>{copy.storesLabel}</p>

          <ul className="space-y-3">
            {PAGES.map(({ id }, position) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={position === index}
                  onClick={() => {
                    setIndex(position);
                    setChosen(true);
                  }}
                  className={`${box} ${position === index ? `border-cyan text-white ${litClass}` : "border-white/15 bg-[#0e1829] text-white/75 hover:border-cyan/50"}`}
                >
                  {copy.pages[id]}
                </button>
              </li>
            ))}
          </ul>
          <Wires count={PAGES.length} lit={[index]} beat={index} isRtl={isRtl} />

          <div className="flex items-center">
            <motion.div
              key={index}
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className={`grid h-32 w-full place-items-center rounded-xl border-2 border-cyan px-1 text-center ${litClass}`}
            >
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mx-auto h-7 w-7 text-cyan" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21M3 21h18M15 12h.01" />
                </svg>
                <span dir="ltr" className="mt-2 block font-mono text-[11px] font-bold text-white sm:text-sm">
                  Firebase.js
                </span>
              </span>
            </motion.div>
          </div>

          <Wires count={STORES.length} lit={page.stores.map((id) => STORES.indexOf(id))} beat={index} isRtl={isRtl} out />
          <ul className="space-y-3">
            {STORES.map((id) => (
              <li key={id} className={`${box} ${page.stores.includes(id) ? `border-cyan text-white delay-500 ${litClass}` : "border-white/15 bg-[#0e1829] text-white/60"}`}>
                {copy.stores[id]}
              </li>
            ))}
          </ul>
        </div>
      </SmallMotion>
      <p className="mt-6 flex items-start gap-3 rounded-xl border border-dashed border-white/25 p-4 text-sm leading-relaxed text-white/80">
        <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-amber-300" />
        {copy.catalogue}
      </p>
    </Reveal>
  );
}

/** Lines between a column of boxes and the door. A light runs along the lit ones, towards or from the door. */
function Wires({ count, lit, beat, isRtl, out = false }) {
  const clipId = useId();
  const mirrored = out !== isRtl; // drawn from many ends on the left to one end on the right
  const paths = Array.from({ length: count }, (_, index) => {
    const y = ((index + 0.5) / count) * 100;
    return `M0 ${y} C55 ${y} 45 50 100 50`;
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className={`h-full w-full ${mirrored ? "-scale-x-100" : ""}`}>
      {paths.map((d, index) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" className={`transition-[stroke] duration-500 ${lit.includes(index) ? "stroke-cyan/60" : "stroke-white/15"}`} />
      ))}
      {/* The light is the part of the bright lines seen through a narrow window that slides across. */}
      <clipPath id={clipId}>
        <motion.rect
          key={beat}
          y="0"
          width="22"
          height="100"
          initial={{ x: out ? 100 : -22 }}
          animate={{ x: out ? -22 : 100 }}
          transition={{ duration: 0.7, delay: out ? 0.55 : 0, ease: "easeInOut" }}
        />
      </clipPath>
      <g clipPath={`url(#${clipId})`} strokeWidth="4" className="stroke-cyan">
        {lit.map((index) => (
          <path key={index} d={paths[index]} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
