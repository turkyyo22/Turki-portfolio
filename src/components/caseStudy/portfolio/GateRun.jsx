"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { CHANGES, GATES, LIVE_CHECKS, gateStates, lastStep } from "@/lib/caseStudies/portfolio";
import { Reveal, SmallMotion, cardClass } from "../motionKit";

const STEP_MS = 620;
const NODES = GATES.length + 1;

const ICONS = {
  plan: "M8 6h11M8 12h11M8 18h11M4 6h.01M4 12h.01M4 18h.01",
  approval: "M7 11v9H4v-9h3Zm0 0 4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1 5.7a2 2 0 0 1-2 1.7H7",
  checks: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 15h9",
  preview: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  merge: "M6 8v8M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm-2.5-2.5C10 12 6 11 6 8",
  live: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.4 5.7 12 3Z",
};

/** The gates a change passes before it goes live. The visitor sends a change and sees where it stops. */
export default function GateRun({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  // `step` is the last gate the change has reached (-1: not yet the first).
  const [trip, setTrip] = useState({ change: CHANGES[0], step: -1 });
  const { change, step } = trip;
  const end = lastStep(change.stopsAt);
  const arrived = step === end;
  const states = gateStates(change.stopsAt, step);
  const live = step === GATES.length;

  useEffect(() => {
    if (!seen || arrived) return undefined;
    const timer = setTimeout(() => setTrip((now) => ({ ...now, step: now.step + 1 })), STEP_MS);
    return () => clearTimeout(timer);
  }, [seen, arrived, step]);

  return (
    <>
      <Reveal className={cardClass}>
        <div ref={ref} role="group" aria-label={copy.pick} className="flex flex-wrap gap-2 sm:gap-3">
          {CHANGES.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === change.id}
              onClick={() => setTrip({ change: option, step: -1 })}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${option.id === change.id ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
            >
              {copy.changes[option.id].name}
            </button>
          ))}
        </div>

        <SmallMotion>
          <div
            // How far along the track the change is, for the line and the moving light.
            style={{ "--at": `${((Math.max(step, -0.5) + 0.5) / NODES) * 100}%` }}
            className="relative mt-9"
          >
            <span aria-hidden="true" className="absolute bottom-[8.33%] start-[1.65rem] top-[8.33%] w-0.5 bg-white/15 lg:inset-x-[8.33%] lg:bottom-auto lg:top-[1.7rem] lg:h-0.5 lg:w-auto" />
            {/* The way already travelled. */}
            <span aria-hidden="true" className="absolute start-[1.65rem] top-[8.33%] h-[max(0px,calc(var(--at)-8.33%))] w-0.5 bg-cyan transition-[height,width] duration-500 ease-in-out lg:start-[8.33%] lg:top-[1.7rem] lg:h-0.5 lg:w-[max(0px,calc(var(--at)-8.33%))]" />
            <span
              key={change.id}
              aria-hidden="true"
              className={`absolute start-[1.65rem] top-[var(--at)] z-0 h-4 w-4 -translate-y-1/2 rounded-full transition-[top,inset-inline-start,background-color] duration-500 ease-in-out ltr:-translate-x-[7px] rtl:translate-x-[7px] lg:start-[var(--at)] lg:top-[1.75rem] ltr:lg:-translate-x-1/2 rtl:lg:translate-x-1/2 ${
                arrived && !live ? "bg-rose-400" : "bg-cyan shadow-[0_0_22px_6px_rgb(var(--accent-cyan-rgb)/0.7)]"
              }`}
            />
            <ol className="relative grid auto-rows-fr lg:grid-cols-6">
              {GATES.map((gate, index) => (
                <Gate key={gate} icon={gate} state={states[index]} title={copy.gates[gate].title} text={copy.gates[gate].text} />
              ))}
              <Gate icon="live" state={live ? "passed" : "waiting"} title={copy.live} bright={live} />
            </ol>
          </div>

          <div aria-live="polite" className="mt-6 min-h-[7.5rem] border-t border-white/10 pt-6 sm:min-h-[6rem]">
            <AnimatePresence mode="wait" initial={false}>
              {arrived ? (
                <motion.div key={change.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <p className={`font-bold ${live ? "text-cyan" : "text-rose-300"}`}>
                    <span aria-hidden="true">{live ? "✓ " : "✕ "}</span>
                    {live ? copy.passed : `${copy.stopped}: ${copy.gates[change.stopsAt].title}`}
                  </p>
                  <p className="mt-2 max-w-3xl text-pretty leading-relaxed text-white md:text-lg">{copy.changes[change.id].result}</p>
                </motion.div>
              ) : (
                <motion.p key="moving" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="text-muted">
                  {copy.moving}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </SmallMotion>
      </Reveal>

      <Reveal>
        <h3 className="mt-14 text-2xl font-bold text-white">{copy.alwaysTitle}</h3>
      </Reveal>
      <ul className="mt-6 grid gap-8 md:grid-cols-3">
        {LIVE_CHECKS.map((id, index) => (
          <li key={id}>
            <Reveal delay={index * 0.1} className="h-full border-t-2 border-cyan/50 pt-4">
              <h4 className="text-lg font-bold text-white">{copy.always[id].title}</h4>
              <p className="mt-2 leading-relaxed text-muted">{copy.always[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

const RING = {
  waiting: "border-white/20 bg-[#0e1829] text-white/55",
  passed: "border-cyan bg-[color-mix(in_srgb,var(--accent-cyan)_22%,#0b1322)] text-cyan",
  stopped: "border-rose-400 bg-[#3a1622] text-rose-200",
};

function Gate({ icon, state, title, text, bright = false }) {
  return (
    <li className="flex items-center gap-4 py-2 lg:flex-col lg:gap-3 lg:px-2 lg:py-0 lg:text-center">
      <motion.span
        aria-hidden="true"
        animate={state === "stopped" ? { x: [0, -6, 6, -4, 4, 0], scale: 1.12 } : { x: 0, scale: state === "passed" ? [1, 1.18, 1] : 1 }}
        transition={{ duration: 0.45, delay: state === "waiting" ? 0 : 0.35 }}
        className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${state === "waiting" ? "" : "delay-300"} ${RING[state]} ${bright ? "shadow-[0_0_34px_rgb(var(--accent-cyan-rgb)/0.75)]" : ""}`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <path d={ICONS[icon]} />
        </svg>
      </motion.span>
      <span>
        <span className="block font-bold text-white">{title}</span>
        {text && <span className="mt-1 block text-pretty text-sm leading-relaxed text-muted">{text}</span>}
      </span>
    </li>
  );
}
