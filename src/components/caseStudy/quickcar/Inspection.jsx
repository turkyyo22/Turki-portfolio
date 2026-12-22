"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { FINDINGS } from "@/lib/caseStudies/carRental";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion, cardClass } from "../motionKit";
import CarArt from "./CarArt";
import Shot from "../Shot";

const LEVEL_STYLE = {
  serious: "border-rose-400/60 bg-rose-400/10 text-rose-200",
  minor: "border-amber-300/50 bg-amber-300/10 text-amber-200",
};

/** The code review as a car inspection: each finding is pinned to a part of the car. */
export default function Inspection({ copy, shotCopy, isRtl }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [index, setIndex] = useState(0);
  const finding = FINDINGS[index];
  const item = copy.items[finding.id];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
      <Reveal className={`${cardClass} lg:sticky lg:top-28`}>
        <SmallMotion>
          <div ref={ref} className="relative mx-auto max-w-xl pb-2 pt-12">
            <CarArt shape="sedan" paint="#8b96a6" className={`block w-full ${isRtl ? "-scale-x-100" : ""}`} />
            {/* The lift's scanner passes over the car once, and the pins appear behind it. */}
            {seen && (
              <motion.span
                aria-hidden="true"
                initial={{ insetInlineStart: "-4%", opacity: 1 }}
                animate={{ insetInlineStart: "102%", opacity: [1, 1, 0] }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
                className="absolute inset-y-4 w-[3px] rounded-full bg-cyan shadow-[0_0_14px_2px_rgb(var(--accent-cyan-rgb)/0.6)]"
              />
            )}
            {FINDINGS.map(({ id, at }, position) => (
              <motion.button
                key={id}
                type="button"
                onClick={() => setIndex(position)}
                aria-pressed={position === index}
                aria-label={format(copy.point, { n: position + 1, title: copy.items[id].title })}
                initial={{ scale: 0 }}
                animate={seen ? { scale: position === index ? 1.18 : 1 } : undefined}
                transition={{ type: "spring", stiffness: 380, damping: 16, delay: seen ? 0 : (at[0] / 100) * 1.6 }}
                style={{ insetInlineStart: `calc(${at[0]}% - 1.125rem)`, top: `calc(3rem + (100% - 3.5rem) * ${at[1] / 100} - 1.125rem)` }}
                className={`absolute grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-bold transition-colors ${position === index ? "z-10 border-white bg-cyan text-[#050a15]" : "border-cyan bg-[#0b1322] text-white hover:bg-cyan/30"}`}
              >
                {position === index && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    className="absolute inset-0 rounded-full border-2 border-cyan"
                  />
                )}
                <span className="relative">{position + 1}</span>
              </motion.button>
            ))}
          </div>
        </SmallMotion>
        <ol className="mt-5 divide-y divide-white/10 border-t border-white/10">
          {FINDINGS.map(({ id }, position) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-pressed={position === index}
                className={`flex w-full items-center gap-3 py-3 text-start text-sm transition-colors ${position === index ? "font-bold text-white" : "text-white/70 hover:text-cyan"}`}
              >
                <span aria-hidden="true" className={`w-5 shrink-0 text-center font-mono ${position === index ? "text-cyan" : ""}`}>
                  {position + 1}
                </span>
                {copy.items[id].title}
              </button>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal delay={0.1} className={`${cardClass} lg:min-h-[33rem]`}>
        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article key={finding.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }} transition={{ duration: 0.4, ease: EASE }}>
              <p className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-md bg-white/10 px-2.5 py-1 text-white/85">{item.part}</span>
                <span className={`rounded-md border px-2.5 py-1 ${LEVEL_STYLE[finding.level]}`}>{copy.levels[finding.level]}</span>
              </p>
              <h3 className="mt-4 text-2xl font-bold leading-snug text-white">{item.title}</h3>
              <h4 className="mt-5 text-sm font-semibold text-muted">{copy.effect}</h4>
              <p className="mt-1 leading-relaxed text-white/85">{item.effect}</p>
              <h4 className="mt-4 text-sm font-semibold text-muted">{copy.repair}</h4>
              <p className="mt-1 leading-relaxed text-white/85">{item.repair}</p>
              {finding.shot && (
                <div className={`mt-6 ${finding.shot.height > finding.shot.width ? "max-w-xs" : ""}`}>
                  <Shot shot={finding.shot} title={item.title} copy={shotCopy} className={finding.shot.height > finding.shot.width ? "aspect-square" : "aspect-[5/3]"} />
                </div>
              )}
            </motion.article>
          </AnimatePresence>
        </div>
      </Reveal>
    </div>
  );
}
