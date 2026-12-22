"use client";

import { motion } from "framer-motion";

import { LOGO_PARTS, LOGO_VIEW_BOX, LOGO_WAVES } from "./munsetLogoPaths";
import { SmallMotion } from "./motionKit";

const DRAW_ORDER = ["word", "dots", "brainRight", "brainLeft"];

/**
 * The Munset logo drawing itself: each part's outline is traced, then filled.
 * Afterwards the three "listening" marks keep pulsing softly.
 */
export default function MunsetLogo({ label, className = "" }) {
  return (
    <SmallMotion>
      <motion.svg
        viewBox={LOGO_VIEW_BOX}
        role="img"
        aria-label={label}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true }}
        className={className}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3"
        fillRule="evenodd"
      >
        {DRAW_ORDER.map((part, index) => (
          <motion.path
            key={part}
            d={LOGO_PARTS[part]}
            variants={{
              hidden: { pathLength: 0, fillOpacity: 0, strokeOpacity: 0 },
              shown: {
                pathLength: 1,
                fillOpacity: 1,
                strokeOpacity: 1,
                transition: {
                  pathLength: { duration: 1.6, delay: index * 0.28, ease: "easeInOut" },
                  strokeOpacity: { duration: 0.1, delay: index * 0.28 },
                  fillOpacity: { duration: 0.6, delay: 1.1 + index * 0.28 },
                },
              },
            }}
          />
        ))}
        {LOGO_WAVES.map((wave, index) => (
          <motion.path
            key={wave}
            d={wave}
            variants={{
              hidden: { opacity: 0 },
              shown: {
                opacity: [0, 1, 0.25, 1],
                transition: { duration: 2.4, delay: 2.2 + index * 0.22, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
              },
            }}
          />
        ))}
      </motion.svg>
    </SmallMotion>
  );
}
