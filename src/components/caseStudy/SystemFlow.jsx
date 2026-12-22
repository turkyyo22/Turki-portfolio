"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { MESSAGE_PATH } from "@/lib/caseStudies/munset";
import { format } from "@/lib/i18n";
import { flowLayout } from "./flowLayout";
import { EASE, Reveal, SmallMotion, cardClass, litClass } from "./motionKit";

const STEP_MS = 3000;

/** The path one message takes through the system, step by step. It plays by itself and can be paused or stepped through. */
export default function SystemFlow({ copy, isRtl }) {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.4 });
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!visible || !playing) return undefined;
    const id = window.setTimeout(() => setStep((current) => (current + 1) % MESSAGE_PATH.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [visible, playing, step]);

  const current = MESSAGE_PATH[step];

  return (
    <Reveal amount={0.1}>
      <div ref={ref} className={cardClass}>
        <SmallMotion>
          <div className="hidden md:block">
            <Diagram shape="wide" copy={copy} isRtl={isRtl} step={step} />
          </div>
          <div className="md:hidden">
            <Diagram shape="tall" copy={copy} isRtl={isRtl} step={step} />
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:gap-6">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-cyan/40 px-4 py-2 text-sm font-bold text-cyan transition-colors hover:bg-cyan/15 active:scale-95"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                {playing ? <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" /> : <path d="M4 2.2v11.6L13.5 8z" />}
              </svg>
              {playing ? copy.pause : copy.play}
            </button>
            <p className="min-h-[3rem] flex-1 text-base font-semibold leading-relaxed text-white sm:min-h-0 md:text-lg">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={current.id}
                  className="block"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {copy.path[current.id]}
                </motion.span>
              </AnimatePresence>
            </p>
            <div className="flex shrink-0 gap-1">
              {MESSAGE_PATH.map(({ id }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-label={`${format(copy.step, { n: index + 1 })}: ${copy.path[id]}`}
                  aria-current={index === step ? "step" : undefined}
                  onClick={() => {
                    setPlaying(false);
                    setStep(index);
                  }}
                  className="group flex h-8 items-center px-1"
                >
                  <span className={`block h-2 rounded-full transition-all duration-300 ${index === step ? "w-7 bg-cyan" : "w-2 bg-white/30 group-hover:bg-white/60"}`} />
                </button>
              ))}
            </div>
          </div>
        </SmallMotion>
      </div>
    </Reveal>
  );
}

const ICONS = {
  app: "M8 2.8h8a1.5 1.5 0 0 1 1.5 1.5v15.4a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5V4.3A1.5 1.5 0 0 1 8 2.8ZM11 18.5h2",
  server: "M4 5h16v6H4zM4 13h16v6H4zM7.5 8h.01M7.5 16h.01",
  openai: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z",
  chroma: "M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 5.5V19",
  supabase: "M4.5 6c0-1.66 3.36-3 7.5-3s7.5 1.34 7.5 3-3.36 3-7.5 3-7.5-1.34-7.5-3ZM4.5 6v12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3",
};

function Diagram({ shape, copy, isRtl, step }) {
  const { width, height, points, links, direct } = flowLayout(shape, isRtl);
  const { from, to } = MESSAGE_PATH[step];
  const start = points[from];
  const end = points[to];

  return (
    <div className="relative mx-auto w-full" style={{ aspectRatio: `${width} / ${height}`, maxWidth: width }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <path d={direct} fill="none" className="stroke-white/25" strokeWidth="1.5" strokeDasharray="3 7" strokeLinecap="round" />
        {links.map(({ id, d }, index) => (
          <motion.path
            key={id}
            d={d}
            fill="none"
            className="stroke-white/25"
            strokeWidth="1.5"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.2 + index * 0.15, ease: EASE }}
          />
        ))}
        {/* The message: a lit line growing toward its target, led by a bright dot. */}
        <motion.line
          key={`line-${step}`}
          x1={start.x}
          y1={start.y}
          className="stroke-cyan"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ x2: start.x, y2: start.y, opacity: 1 }}
          animate={{ x2: end.x, y2: end.y, opacity: [1, 1, 0.35] }}
          transition={{ duration: 1.1, ease: "easeInOut", opacity: { duration: 2.6, times: [0, 0.6, 1] } }}
        />
        <motion.circle
          key={`dot-${step}`}
          r="7"
          className="fill-white"
          style={{ filter: "drop-shadow(0 0 6px var(--accent-cyan))" }}
          initial={{ cx: start.x, cy: start.y, opacity: 1 }}
          animate={{ cx: end.x, cy: end.y, opacity: [1, 1, 0] }}
          transition={{ duration: 1.1, ease: "easeInOut", opacity: { duration: 1.3, times: [0, 0.85, 1] } }}
        />
      </svg>

      {Object.entries(points).map(([id, point]) => {
        const lit = id === from || id === to;
        return (
          <div
            key={id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(point.x / width) * 100}%`, top: `${(point.y / height) * 100}%` }}
          >
            <motion.div
              // The part a message arrives at gives a small bounce as it lands.
              key={id === to ? `${id}-${step}` : id}
              animate={id === to ? { scale: [1, 1, 1.07, 1] } : { scale: 1 }}
              transition={{ duration: 1.5, times: [0, 0.68, 0.82, 1] }}
              className={`flex w-[7.6rem] flex-col items-center rounded-xl border px-2 py-3 text-center transition-colors duration-500 md:w-40 md:py-4 ${
                lit ? `border-cyan ${litClass}` : "border-white/15 bg-[#0d1626]"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`h-6 w-6 transition-colors duration-500 md:h-7 md:w-7 ${lit ? "text-cyan" : "text-white/60"}`} aria-hidden="true">
                <path d={ICONS[id]} />
              </svg>
              <span className="mt-1.5 text-sm font-bold leading-tight text-white">{copy.nodes[id].name}</span>
              <span className="mt-0.5 font-label text-[11px] text-muted">{copy.nodes[id].tech}</span>
            </motion.div>
          </div>
        );
      })}

      <p
        className={`absolute text-xs leading-snug text-white/60 ${shape === "wide" ? "bottom-[3%] w-52 ltr:left-[26%] rtl:right-[26%]" : "top-[17%] w-[5.5rem] ltr:left-1 rtl:right-1"}`}
      >
        {copy.direct}
      </p>
    </div>
  );
}
