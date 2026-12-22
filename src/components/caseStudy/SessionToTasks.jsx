"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useInView } from "framer-motion";

import { SESSIONS, TASK_EXAMPLES, TASK_LIBRARY } from "@/lib/caseStudies/munset";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion, cardClass, litClass } from "./motionKit";

// How long each stage plays before the next: conversation, summary, choosing.
// The last stage (the week's tasks) stays until another sentence is picked.
const STAGE_MS = [3600, 2600, 3200];
const LAST_STAGE = STAGE_MS.length;

export function SolutionSteps({ copy }) {
  return (
    <SmallMotion>
      <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <motion.span
          aria-hidden="true"
          // From the first icon to the last: a quarter of the row, less the gaps, from the end.
          className="absolute start-6 top-6 hidden h-px [inset-inline-end:calc((100%-4.5rem)/4-1.5rem)] bg-gradient-to-r from-cyan to-blue lg:block ltr:origin-left rtl:origin-right rtl:bg-gradient-to-l"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE }}
        />
        {copy.steps.map((step, index) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: index * 0.18 }}
          >
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-cyan/50 bg-deep">
              <StepIcon index={index} />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
          </motion.li>
        ))}
      </ol>
    </SmallMotion>
  );
}

function StepIcon({ index }) {
  if (index === 1) {
    // Eight sessions: eight dots around a ring, lighting one after another.
    return (
      <svg viewBox="-12 -12 24 24" className="h-7 w-7" aria-hidden="true">
        {Array.from({ length: SESSIONS }, (_, dot) => {
          const angle = (dot / SESSIONS) * 2 * Math.PI - Math.PI / 2;
          return (
            <motion.circle
              key={dot}
              cx={(9 * Math.cos(angle)).toFixed(2)}
              cy={(9 * Math.sin(angle)).toFixed(2)}
              r="2"
              className="fill-cyan"
              animate={{ opacity: [0.25, 1, 0.25] }}
              transition={{ duration: 2.4, delay: dot * 0.3, repeat: Infinity }}
            />
          );
        })}
      </svg>
    );
  }
  const paths = [
    "M8 6h9M8 12h9M8 18h5M4 6h.01M4 12h.01M4 18h.01",
    null,
    "M4 6.5l2 2 3.5-4M4 16.5l2 2 3.5-4M13 7h7M13 17h7",
    "M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7",
  ];
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-cyan" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        d={paths[index]}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay: 0.3 + index * 0.18, ease: "easeInOut" }}
      />
    </svg>
  );
}

/**
 * An illustration of the app's key idea: a short conversation is summed up, one
 * to three tasks light up in the fixed library, and they fly to the week's list.
 * Nothing here calls a model: the examples and their tasks are written by hand.
 */
export default function SessionToTasks({ copy }) {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.35 });
  const [run, setRun] = useState({ example: TASK_EXAMPLES[0], stage: 0 });
  const [done, setDone] = useState([]);
  const { example, stage } = run;
  const text = copy.examples[example.id];

  useEffect(() => {
    if (!visible || stage >= LAST_STAGE) return undefined;
    const id = window.setTimeout(() => setRun((current) => ({ ...current, stage: current.stage + 1 })), STAGE_MS[stage]);
    return () => window.clearTimeout(id);
  }, [visible, stage, example]);

  const start = (next) => {
    setDone([]);
    setRun({ example: next, stage: 0 });
  };
  const toggle = (task) => setDone((list) => (list.includes(task) ? list.filter((item) => item !== task) : [...list, task]));
  const allDone = stage === LAST_STAGE && done.length === example.picks.length;

  return (
    <Reveal amount={0.1}>
      <div ref={ref} className={cardClass}>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-xl font-bold text-white md:text-2xl">{copy.demoTitle}</h3>
          <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-white/70">{copy.demoBadge}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={copy.demoLead}>
          <span className="me-1 text-sm text-muted">{copy.demoLead}</span>
          {TASK_EXAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === example.id}
              onClick={() => start(item)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors active:scale-95 ${
                item.id === example.id ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"
              }`}
            >
              {copy.examples[item.id].chip}
            </button>
          ))}
        </div>

        <ol className="mt-6 grid grid-cols-4 gap-2">
          {copy.stages.map((label, index) => (
            <li key={label} aria-current={index === stage ? "step" : undefined}>
              <span className="block h-1 overflow-hidden rounded-full bg-white/10">
                <motion.span
                  key={`${example.id}-${index <= stage}`}
                  className="block h-full rounded-full bg-cyan ltr:origin-left rtl:origin-right"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: index <= stage ? 1 : 0 }}
                  transition={{ duration: index === stage && stage < LAST_STAGE ? STAGE_MS[stage] / 1000 : 0.4, ease: "linear" }}
                />
              </span>
              <span className={`mt-2 block text-xs leading-snug transition-colors ${index === stage ? "font-bold text-white" : "text-muted"}`}>{label}</span>
            </li>
          ))}
        </ol>

        <SmallMotion>
          <LayoutGroup id="session-to-tasks">
            <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_1.35fr]">
              <div className="flex flex-col gap-6">
                <Conversation key={example.id} text={text} stage={stage} summaryLabel={copy.stages[1]} />
                <WeekList copy={copy} example={example} shown={stage === LAST_STAGE} done={done} onToggle={toggle} allDone={allDone} />
              </div>
              <Library copy={copy} example={example} stage={stage} />
            </div>
          </LayoutGroup>
        </SmallMotion>
        <p className="mt-6 text-xs leading-relaxed text-muted">{copy.demoNote}</p>
      </div>
    </Reveal>
  );
}

const bubble = {
  initial: { opacity: 0, y: 14, scale: 0.94 },
  animate: { opacity: 1, y: 0, scale: 1 },
};

function Conversation({ text, stage, summaryLabel }) {
  const summed = stage >= 1;
  return (
    <div className="flex min-h-[13.5rem] flex-col gap-3">
      <motion.p {...bubble} transition={{ duration: 0.5, ease: EASE }} className={`max-w-[88%] self-end rounded-2xl rounded-ee-sm bg-cyan/15 px-4 py-3 text-sm leading-relaxed text-white transition-opacity duration-500 ${summed ? "!opacity-50" : ""}`}>
        {text.user}
      </motion.p>
      <motion.p
        {...bubble}
        transition={{ duration: 0.5, delay: 1.3, ease: EASE }}
        className={`max-w-[88%] self-start rounded-2xl rounded-es-sm bg-white/[0.07] px-4 py-3 text-sm leading-relaxed text-white/90 ${summed ? "!opacity-50" : ""}`}
      >
        {text.reply}
      </motion.p>
      <AnimatePresence>
        {summed && (
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="rounded-xl border border-cyan/40 bg-cyan/[0.06] px-4 py-3"
          >
            <p className="text-xs font-semibold text-cyan">{summaryLabel}</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-white">{text.summary}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Library({ copy, example, stage }) {
  const choosing = stage === 2;
  const moved = stage === LAST_STAGE;
  return (
    <div>
      <h4 className="text-sm font-semibold text-muted">{copy.libraryLabel}</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {TASK_LIBRARY.map((task, index) => {
          const pick = example.picks.indexOf(task);
          const picked = pick !== -1;
          return (
            <li key={task} className="relative">
              {/* Keeps the task's place in the library after it moves to the list. */}
              <span className={`block rounded-lg border border-dashed px-3 py-2 text-[13px] ${moved && picked ? "border-cyan/40 text-white/40" : "border-transparent text-transparent"}`}>
                {copy.library[task]}
              </span>
              {!(moved && picked) && (
                <motion.span
                  key={`${example.id}-${choosing}`}
                  layoutId={picked ? `${example.id}-${task}` : undefined}
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-lg border px-3 py-2 text-[13px] ${choosing && picked ? "border-cyan bg-cyan/20 text-white" : "border-white/10 bg-white/[0.04] text-white/75"}`}
                  // While choosing, a light sweeps the library; the picks stay lit and the rest dim.
                  initial={choosing ? { opacity: 0.75 } : false}
                  animate={choosing ? { opacity: picked ? [0.75, 1, 1] : [0.75, 1, 0.35], scale: picked ? [1, 1, 1.06] : [1, 1.03, 1] } : { opacity: 1, scale: 1 }}
                  transition={{ duration: 0.9, delay: choosing ? index * 0.07 : 0 }}
                >
                  {copy.library[task]}
                </motion.span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function WeekList({ copy, example, shown, done, onToggle, allDone }) {
  return (
    <div className="relative">
      <h4 className="text-sm font-semibold text-muted">{copy.listLabel}</h4>
      <ul className="mt-3 min-h-[10.5rem] space-y-2 rounded-xl border border-dashed border-white/15 p-2.5">
        {!shown && <li className="px-2 py-3 text-sm text-white/45">{copy.listEmpty}</li>}
        {shown &&
          example.picks.map((task, index) => {
            const checked = done.includes(task);
            return (
              <motion.li
                key={task}
                layoutId={`${example.id}-${task}`}
                transition={{ type: "spring", stiffness: 130, damping: 19, delay: index * 0.14 }}
                className={`rounded-lg border border-cyan/50 ${litClass}`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={format(copy.markDone, { task: copy.library[task] })}
                  onClick={() => onToggle(task)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-start text-sm font-semibold text-white"
                >
                  <span className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${checked ? "border-cyan bg-cyan" : "border-white/40"}`}>
                    {checked && (
                      <>
                        <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#050a15]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <motion.path d="M5 10.5l3.4 3.4L15.5 6.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
                        </svg>
                        <Burst />
                      </>
                    )}
                  </span>
                  <span className={checked ? "text-white/60 line-through decoration-cyan" : ""}>{copy.library[task]}</span>
                </button>
              </motion.li>
            );
          })}
      </ul>
      <p aria-live="polite" className="mt-2 h-5 text-sm font-semibold text-cyan">
        {allDone && (
          <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="block">
            {copy.done}
          </motion.span>
        )}
      </p>
    </div>
  );
}

const SPARKS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * 2 * Math.PI;
  return { x: Math.cos(angle) * 24, y: Math.sin(angle) * 24 };
});

/** A few sparks when a task is ticked off. */
function Burst() {
  return SPARKS.map((spark, index) => (
    <motion.span
      key={index}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -ml-0.5 -mt-0.5 h-1 w-1 rounded-full bg-cyan"
      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      animate={{ x: spark.x, y: spark.y, opacity: 0, scale: 0.4 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    />
  ));
}
