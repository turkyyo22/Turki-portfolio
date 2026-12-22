"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";

import { REASONS, TEST_QUESTIONS, TEST_SECONDS } from "@/lib/caseStudies/sevenSeconds";
import { format } from "@/lib/i18n";
import { scrollToId } from "@/lib/smoothScroll";
import { EASE, Reveal, SmallMotion } from "../motionKit";
import { CountdownRing, Wordmark, creamClass, paperClass } from "./brand";

const DESK_ID = "recruiter-desk";

const buttonClass =
  "inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] transition-all hover:brightness-110 active:scale-95";
const quietClass = "rounded-lg px-3 py-3 text-sm font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition-colors hover:text-cyan";

/**
 * The visitor plays the recruiter: a weak CV turns over for seven seconds, then come
 * three questions about it, then the same CV before and after under a slider.
 * `phase` is "idle", "reading", "asking" or "compare".
 */
export default function SevenSecondTest({ copy, isRtl }) {
  const [phase, setPhase] = useState("idle");
  const [left, setLeft] = useState(TEST_SECONDS);
  const [answers, setAnswers] = useState({});
  const panelRef = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (phase !== "reading") return undefined;
    const timer = window.setTimeout(() => {
      if (left > 1) setLeft(left - 1);
      else setPhase("asking");
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, left]);

  // The pressed button leaves with its phase, so the keyboard moves on to the new panel.
  useEffect(() => {
    if (started.current) panelRef.current?.focus({ preventScroll: true });
    started.current = true;
  }, [phase]);

  const start = () => {
    setAnswers({});
    setLeft(TEST_SECONDS);
    setPhase("reading");
    // The whole CV has to be on the screen before the seconds run.
    scrollToId(DESK_ID);
  };

  return (
    <>
      <div id={DESK_ID} className="grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <SmallMotion>
          <div ref={panelRef} tabIndex={-1} className="outline-none lg:sticky lg:top-28 lg:min-h-[26rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={phase} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: EASE }}>
                {phase === "idle" && (
                  <Panel title={copy.idle.title} text={copy.idle.text}>
                    <button type="button" onClick={start} className={buttonClass}>
                      {copy.idle.start}
                    </button>
                    <button type="button" onClick={() => setPhase("compare")} className={quietClass}>
                      {copy.idle.skip}
                    </button>
                  </Panel>
                )}
                {phase === "reading" && (
                  <div role="timer" className="flex items-center gap-5">
                    <CountdownRing left={left} />
                    <div>
                      <h3 className="text-2xl font-bold text-white">{copy.reading.title}</h3>
                      <p className="mt-1 text-muted md:text-lg">{copy.reading.text}</p>
                    </div>
                  </div>
                )}
                {phase === "asking" && <Questions copy={copy} answers={answers} onAnswer={(id, option) => setAnswers((now) => ({ ...now, [id]: option }))} onNext={() => setPhase("compare")} />}
                {phase === "compare" && (
                  <Panel title={copy.compare.title} text={copy.compare.text}>
                    <p className="w-full font-semibold text-cyan">{copy.compare.hint}</p>
                    <button type="button" onClick={start} className={quietClass}>
                      {copy.compare.again}
                    </button>
                  </Panel>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </SmallMotion>
        <Reveal amount={0.1}>
          <SaraCv copy={copy} phase={phase} isRtl={isRtl} />
        </Reveal>
      </div>

      <ul className="mt-20 grid gap-8 md:grid-cols-3">
        {REASONS.map((id, index) => (
          <li key={id}>
            <Reveal delay={index * 0.1} className="h-full border-t-2 border-cyan/50 pt-4">
              <h3 className="text-lg font-bold text-white">{copy.reasons[id].title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{copy.reasons[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="mt-14">
        <div className="relative overflow-hidden rounded-2xl bg-[#1b4d3e] p-7 sm:p-10">
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3, ease: EASE }}
            className="absolute inset-x-0 top-0 h-1.5 bg-[#c4783a] ltr:origin-left rtl:origin-right"
          />
          <h3 className="text-balance text-2xl font-bold leading-snug text-white md:text-3xl">{copy.rule.title}</h3>
          <p className="mt-4 max-w-3xl text-pretty leading-relaxed text-[#dcebe3] md:text-lg">{copy.rule.text}</p>
        </div>
      </Reveal>
    </>
  );
}

function Panel({ title, text, children }) {
  return (
    <>
      <h3 className="text-2xl font-bold text-white md:text-3xl">{title}</h3>
      <p className="mt-3 max-w-lg text-pretty leading-relaxed text-muted md:text-lg">{text}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>
    </>
  );
}

function Questions({ copy, answers, onAnswer, onNext }) {
  const answered = TEST_QUESTIONS.filter(({ id }) => answers[id]);
  const score = answered.filter(({ id, answer }) => answers[id] === answer).length;
  const finished = answered.length === TEST_QUESTIONS.length;

  return (
    <>
      <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.asking.title}</h3>
      <ol className="mt-5 space-y-6">
        {TEST_QUESTIONS.map(({ id, options, answer }) => {
          const { title, options: names, answer: explanation } = copy.questions[id];
          const picked = answers[id];
          return (
            <li key={id}>
              <p className="font-bold text-white md:text-lg">{title}</p>
              <div role="group" aria-label={title} className="mt-2.5 flex flex-wrap gap-2">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={picked === option}
                    disabled={Boolean(picked)}
                    onClick={() => onAnswer(id, option)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${optionClass(picked, option, answer)}`}
                  >
                    {names[option]}
                  </button>
                ))}
              </div>
              <div aria-live="polite">
                {picked && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3 }} className="overflow-hidden text-sm leading-relaxed text-muted">
                    <span className="block pt-2">
                      <strong className={picked === answer ? "text-cyan" : "text-amber-300"}>{picked === answer ? copy.asking.right : copy.asking.wrong}</strong> {explanation}
                    </span>
                  </motion.p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {finished && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.25 }} className="mt-7 flex flex-wrap items-center gap-5">
          <p className="text-3xl font-bold text-cyan">{format(copy.score, { score, total: TEST_QUESTIONS.length })}</p>
          <button type="button" onClick={onNext} className={buttonClass}>
            {copy.asking.next}
          </button>
        </motion.div>
      )}
    </>
  );
}

function optionClass(picked, option, answer) {
  if (!picked) return "border-white/20 text-white hover:border-cyan hover:bg-cyan/10";
  if (option === answer) return "border-cyan bg-cyan/15 text-white";
  return option === picked ? "border-amber-300/70 text-amber-200" : "border-white/10 text-white/40";
}

/** Sara's CV on the recruiter's desk: face down, face up, or under the slider. */
function SaraCv({ copy, phase, isRtl }) {
  const comparing = phase === "compare";
  const faceUp = phase === "reading" || comparing;
  // How much of the CV is still the old one, in percent from the reading side.
  const [old, setOld] = useState(100);

  useEffect(() => {
    if (!comparing) return undefined;
    // It sweeps to the new CV once, then rests in the middle for the visitor.
    const controls = animate(100, [100, 0, 50], { duration: 3.4, times: [0, 0.55, 1], delay: 0.9, ease: "easeInOut", onUpdate: setOld });
    return () => {
      controls.stop();
      setOld(100);
    };
  }, [comparing]);

  return (
    <div className={`rounded-3xl p-5 sm:p-8 ${creamClass} [perspective:1600px]`}>
      <motion.div initial={false} animate={{ rotateY: faceUp ? 0 : 180 }} transition={{ duration: 0.7, ease: EASE }} className="relative mx-auto max-w-[27rem] [transform-style:preserve-3d]">
        <div aria-hidden={!faceUp} className={`relative grid overflow-hidden [backface-visibility:hidden] ${paperClass}`}>
          <WeakCv cv={copy.cv} />
          <div
            aria-hidden={!comparing}
            style={{ clipPath: isRtl ? `inset(0 ${old}% 0 0)` : `inset(0 0 0 ${old}%)` }}
            className={`bg-[#fffefa] [grid-area:1/1] ${comparing ? "" : "invisible"}`}
          >
            <ClearCv cv={copy.cv} />
          </div>
          {comparing && <Slider copy={copy.compare} old={old} onChange={setOld} />}
        </div>
        <div aria-hidden="true" className={`absolute inset-0 grid place-items-center border-2 border-[#1b4d3e]/20 [backface-visibility:hidden] [transform:rotateY(180deg)] ${paperClass}`}>
          <Wordmark alt="" className="w-1/2 opacity-90" />
        </div>
      </motion.div>
    </div>
  );
}

function Slider({ copy, old, onChange }) {
  const tag = "pointer-events-none absolute top-3 rounded-full px-3 py-1 text-xs font-bold text-white transition-opacity duration-200";
  return (
    <>
      <span className={`${tag} start-3 bg-[#8a4b1c] ${old < 18 ? "opacity-0" : ""}`}>{copy.before}</span>
      <span className={`${tag} end-3 bg-[#1b4d3e] ${old > 82 ? "opacity-0" : ""}`}>{copy.after}</span>
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={Math.round(old)}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={copy.slider}
        className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0 [touch-action:pan-y]"
      />
      <span aria-hidden="true" style={{ insetInlineStart: `${old}%` }} className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#c4783a] peer-focus-visible:[&>span]:ring-4">
        <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#c4783a] bg-[#fffefa] text-[#1b4d3e] shadow-lg ring-[#c4783a]/40">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </span>
    </>
  );
}

const sheetClass = "p-6 text-[13px] leading-relaxed [grid-area:1/1] sm:p-8 sm:text-sm";

/** The weak CV, as people really write them: vague, crowded, and missing dates. */
function WeakCv({ cv }) {
  const { weak } = cv;
  return (
    <div className={sheetClass}>
      <p className="font-serif text-2xl font-bold italic text-[#6b3fa0] sm:text-3xl">{cv.name}</p>
      <p className="mt-1 text-[#6b3fa0]">{weak.title}</p>
      <p dir="ltr" className="text-xs text-[#55554f] rtl:text-right">
        {cv.email} | 0500000000
      </p>
      <p className="mt-6 font-bold text-[#6b3fa0] underline">{cv.experience}</p>
      <p className="mt-1 flex justify-between gap-3">
        <span>{weak.job}</span>
        <span className="text-[#55554f]">{weak.jobDates}</span>
      </p>
      <p className="mt-2 text-justify text-[#55554f]">{weak.text}</p>
      <p className="mt-4 flex justify-between gap-3">
        <span>{weak.oldJob}</span>
        <bdi className="text-[#55554f]">{weak.oldDates}</bdi>
      </p>
    </div>
  );
}

function ClearCv({ cv }) {
  const { clear } = cv;
  const heading = "mt-4 border-b border-[#1b4d3e]/50 pb-0.5 font-bold text-[#1b4d3e]";
  return (
    <div className={sheetClass}>
      <p className="text-xl font-bold text-[#1b4d3e] sm:text-2xl">{cv.name}</p>
      <p className="font-semibold">{clear.title}</p>
      <p className="text-xs text-[#55554f]">
        {clear.city} | <bdi>050 000 0000</bdi> | <bdi>{cv.email}</bdi>
      </p>
      <p className={heading}>{clear.summary}</p>
      <p className="mt-1">{clear.summaryText}</p>
      <p className={heading}>{cv.experience}</p>
      <p className="mt-1 font-bold">{clear.job}</p>
      <p className="text-xs text-[#55554f]">
        {clear.jobPlace} | {clear.jobDates}
      </p>
      <ul className="list-disc ps-4">
        {clear.jobPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="mt-2 font-bold">{clear.oldJob}</p>
      <p className="text-xs text-[#55554f]">
        {clear.oldPlace} | {clear.oldDates}
      </p>
      <p className={heading}>{clear.education}</p>
      <p className="mt-1">{clear.educationText}</p>
    </div>
  );
}
