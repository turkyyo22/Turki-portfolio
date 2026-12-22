"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

import { BACK_PARTS, FAILING_STEP, FRONT_PARTS, RUN, WHYS } from "@/lib/caseStudies/sevenSeconds";
import { Reveal, SmallMotion, cardClass, litClass } from "../motionKit";

const STEP_MS = 1500;
const FAIL_MS = 4200;
const LAST = RUN.length - 1;

/** One CV going through the system. Each step lights the parts it uses; a failed one starts again from itself. */
export default function EngineRun({ copy, isRtl }) {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.35 });
  const [run, setRun] = useState({ at: 0, playing: true, failed: false });
  const { at, playing, failed } = run;
  const step = RUN[at];
  const running = playing && (failed || at < LAST);

  useEffect(() => {
    if (!visible || !running) return undefined;
    const timer = window.setTimeout(
      () => setRun((now) => (now.failed ? { ...now, failed: false } : { ...now, at: now.at + 1 })),
      failed ? FAIL_MS : STEP_MS
    );
    return () => window.clearTimeout(timer);
  }, [visible, running, failed, at]);

  const uses = failed ? [] : step.uses;
  const actionClass = "rounded-lg border px-5 py-2.5 text-sm font-bold transition-all active:scale-95";

  return (
    <>
      <Reveal amount={0.1} className={cardClass}>
        <SmallMotion>
          <div ref={ref}>
            <ul className="grid grid-cols-3 gap-2 sm:gap-8 lg:gap-14">
              {FRONT_PARTS.map((id) => (
                <Part key={id} text={copy.parts[id]} lit={uses.includes(id)} />
              ))}
            </ul>
            <Wires uses={uses} isRtl={isRtl} />
            <ul className="grid grid-cols-4 gap-2 sm:gap-4">
              {BACK_PARTS.map((id) => (
                <Part key={id} text={copy.parts[id]} lit={uses.includes(id)} />
              ))}
            </ul>

            <ol aria-label={copy.stepsLabel} className="relative mt-9 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
              {RUN.map(({ id, by }, index) => (
                <li key={id}>
                  <StepButton title={copy.steps[id].title} by={by} byLabel={copy.by[by]} state={stepState(index, at, failed)} onPick={() => setRun({ at: index, playing: false, failed: false })} />
                </li>
              ))}
            </ol>

            <div className="mt-6 flex min-h-[7rem] flex-col justify-between gap-5 border-t border-white/10 pt-5 sm:min-h-[5.5rem] lg:flex-row lg:items-start">
              <div aria-live={failed || !playing ? "polite" : "off"} className="max-w-2xl">
                <motion.p key={failed ? "failed" : step.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="text-pretty leading-relaxed text-white md:text-lg">
                  {failed ? copy.failed : copy.steps[step.id].text}
                </motion.p>
                {!failed && <p className={`mt-1 text-sm font-semibold ${step.by === "app" ? "text-cyan" : "text-[#f0c9a0]"}`}>{copy.by[step.by]}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button type="button" onClick={() => setRun({ at: FAILING_STEP, playing: true, failed: true })} className={`${actionClass} border-rose-400/60 text-rose-200 hover:bg-rose-500/15`}>
                  {copy.break}
                </button>
                <button type="button" onClick={() => setRun({ at: 0, playing: true, failed: false })} className={`${actionClass} border-white/20 text-white hover:border-cyan/60 hover:text-cyan`}>
                  {copy.play}
                </button>
              </div>
            </div>
          </div>
        </SmallMotion>
      </Reveal>
      <p className="mt-4 text-sm text-muted">{copy.note}</p>

      <ul className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {WHYS.map((id, index) => (
          <li key={id}>
            <Reveal delay={(index % 2) * 0.1} className="h-full border-t-2 border-cyan/50 pt-4">
              <h3 className="text-xl font-bold text-white">{copy.whys[id].title}</h3>
              <p className="mt-2 text-pretty leading-relaxed text-muted">{copy.whys[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

function stepState(index, at, failed) {
  if (index < at) return "done";
  if (index > at) return "waiting";
  return failed ? "failed" : "now";
}

function Part({ text, lit }) {
  return (
    <li className={`flex min-h-[4.5rem] flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center transition-all duration-500 sm:min-h-[5.5rem] sm:px-3 ${lit ? `border-cyan shadow-[0_0_34px_rgb(var(--accent-cyan-rgb)/0.35)] ${litClass}` : "border-white/15 bg-[#0e1829]"}`}>
      <span className={`text-xs font-bold leading-tight transition-colors duration-500 sm:text-base ${lit ? "text-white" : "text-white/75"}`}>{text.title}</span>
      <span className="mt-1 hidden text-xs leading-snug text-muted sm:block">{text.text}</span>
    </li>
  );
}

// From the two parts of the upper row that call the others, to the four below. Units: 12 across.
const WIRES = [
  { from: ["web", 6], to: ["database", 1.5] },
  { from: ["web", 6], to: ["files", 4.5] },
  { from: ["jobs", 10], to: ["ai", 7.5] },
  { from: ["jobs", 10], to: ["pdf", 10.5] },
  // The jobs reach the database and the files too.
  { from: ["jobs", 10], to: ["database", 1.5], quiet: true },
  { from: ["jobs", 10], to: ["files", 4.5], quiet: true },
];

function Wires({ uses, isRtl }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 4" preserveAspectRatio="none" fill="none" className={`h-12 w-full sm:h-16 ${isRtl ? "-scale-x-100" : ""}`}>
      {WIRES.map(({ from, to, quiet }) => {
        const lit = uses.includes(from[0]) && uses.includes(to[0]);
        const d = `M${from[1]} 0 C${from[1]} 2.6 ${to[1]} 1.4 ${to[1]} 4`;
        return (
          <g key={`${from[0]}-${to[0]}`}>
            {!quiet && <path d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" className="stroke-white/20" />}
            <path d={d} vectorEffect="non-scaling-stroke" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 12" className={`seven-flow stroke-cyan transition-opacity duration-500 ${lit ? "opacity-100" : "opacity-0"}`} />
          </g>
        );
      })}
    </svg>
  );
}

const STEP_LOOK = {
  waiting: "border-white/15 text-white/65 hover:border-white/40",
  done: "border-white/25 bg-white/10 text-white",
  failed: "border-rose-400 bg-[#3a1622] text-rose-100",
};

function StepButton({ title, by, byLabel, state, onPick }) {
  const now = by === "app" ? "border-cyan bg-cyan text-[#050a15]" : "border-[#f0c9a0] bg-[#f0c9a0] text-[#2b1708]";
  return (
    <motion.button
      type="button"
      onClick={onPick}
      aria-current={state === "now" || state === "failed" ? "step" : undefined}
      animate={state === "failed" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0, scale: state === "now" ? 1.05 : 1 }}
      transition={{ duration: 0.4 }}
      className={`flex w-full items-center justify-center gap-1.5 rounded-full border px-2 py-2.5 text-[13px] font-bold transition-colors duration-300 ${STEP_LOOK[state] ?? now}`}
    >
      <span className="sr-only">{byLabel}: </span>
      {state === "done" ? <span aria-hidden="true">✓</span> : <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dotClass(state, by)}`} />}
      {title}
    </motion.button>
  );
}

function dotClass(state, by) {
  if (state === "now") return "bg-black/60";
  if (state === "failed") return "bg-rose-400";
  return by === "app" ? "bg-cyan" : "bg-[#f0c9a0]";
}
