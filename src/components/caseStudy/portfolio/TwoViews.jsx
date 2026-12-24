"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import CoreBot from "@/components/assistant/CoreBot";
import SkillIcon from "@/components/SkillIcon";
import { DEMO_QUESTIONS, DEMO_SKILLS, MOST_DEMO_SKILLS, VIEW_SHOTS, addSkill, moveUp, viewShot } from "@/lib/caseStudies/portfolio";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion } from "../motionKit";
import Shot from "../Shot";

// Sliding sends many changes in a row; one light at a time is enough to follow.
const BEAM_EVERY_MS = 450;
const PARTS = ["progress", "skills", "questions"];
const onlyWhen = (shown) => (shown ? "" : "max-lg:hidden");

/** The dashboard and the site side by side: what the visitor changes in the first shows up in the second. */
export default function TwoViews({ copy, lang }) {
  const { demo } = copy;
  const [progress, setProgress] = useState(45);
  const [skills, setSkills] = useState(DEMO_SKILLS);
  const [questions, setQuestions] = useState(DEMO_QUESTIONS);
  // Counts the changes sent to the site. Each one plays the light between the two views again.
  const [sent, setSent] = useState(0);
  const [status, setStatus] = useState("");
  // On a phone both views show one part at a time, so a change and its result fit on the screen.
  const [part, setPart] = useState(PARTS[0]);
  const lastSent = useRef(0);

  const send = (now, message = "") => {
    setStatus(message);
    if (now - lastSent.current < BEAM_EVERY_MS) return;
    lastSent.current = now;
    setSent((count) => count + 1);
  };

  return (
    <>
      <Reveal>
        <SmallMotion>
          <div role="group" aria-label={demo.pick} className="mb-4 flex flex-wrap gap-2 lg:hidden">
            {PARTS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={part === id}
                onClick={() => setPart(id)}
                className={`min-h-10 rounded-lg border px-3.5 text-sm font-semibold transition-colors ${part === id ? "border-tape bg-tape text-tape-ink" : "border-white/15 text-white/80"}`}
              >
                {demo.partNames[id]}
              </button>
            ))}
          </div>
          <div className="grid items-stretch lg:grid-cols-[1fr_5rem_1fr]">
            <Workshop
              demo={demo}
              part={part}
              progress={progress}
              skills={skills}
              questions={questions}
              onProgress={(value, now) => {
                setProgress(value);
                send(now);
              }}
              onSkills={(next, now, message) => {
                setSkills(next);
                send(now, message);
              }}
              onQuestions={(next, now, message) => {
                setQuestions(next);
                send(now, message);
              }}
            />
            <Beam sent={sent} />
            <Site demo={demo} part={part} progress={progress} skills={skills} questions={questions} sent={sent} />
          </div>
        </SmallMotion>
        <p role="status" className="sr-only">
          {status}
        </p>
      </Reveal>

      <Reveal className="mt-12 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div>
          <h3 className="text-lg font-bold text-white md:text-xl">{copy.partsTitle}</h3>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {copy.parts.map((part) => (
              <li key={part} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/85">
                {part}
              </li>
            ))}
          </ul>
        </div>
        <figure className="border-s-2 border-tape ps-5">
          <blockquote className="text-lg font-bold leading-relaxed text-white">{lang === "ar" ? `«${copy.quote.text}»` : `“${copy.quote.text}”`}</blockquote>
          <figcaption className="mt-2 text-sm leading-relaxed text-muted">
            <span className="font-semibold text-tape">{copy.quote.date}</span>
            <span className="mt-1 block">{copy.quote.after}</span>
          </figcaption>
        </figure>
      </Reveal>

      <ul className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
        {VIEW_SHOTS.map((id, index) => (
          <li key={id}>
            <Reveal delay={index * 0.1}>
              <Shot shot={viewShot(id, lang)} title={copy.shots[id].title} copy={copy} className="aspect-[16/10]" sizes="(max-width: 768px) 92vw, 360px" />
              <h3 className="mt-4 font-bold text-white">{copy.shots[id].title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{copy.shots[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">{copy.picturesNote}</p>
    </>
  );
}

const workshopCard = "rounded-lg border border-rule bg-paper p-4";
const workshopFocus = "focus-visible:outline-ink";

/** A small copy of the dashboard, in its own colours. */
function Workshop({ demo, part, progress, skills, questions, onProgress, onSkills, onQuestions }) {
  const [name, setName] = useState("");
  const progressId = useId();
  const skillId = useId();
  const full = skills.length >= MOST_DEMO_SKILLS;

  const submit = (event) => {
    event.preventDefault();
    const next = addSkill(skills, name);
    setName("");
    if (next !== skills) onSkills(next, event.timeStamp, format(demo.added, { name: next.at(-1) }));
  };

  return (
    <section
      aria-label={demo.mine}
      style={{ background: "radial-gradient(34rem 22rem at 80% -7rem, rgb(142 104 158 / 0.5), transparent 72%), linear-gradient(165deg, #403f45 0%, #37393f 42%, #2a2d33 100%)" }}
      className="rounded-xl border border-rule p-4 text-ink sm:p-5"
    >
      <h3 className="inline-block bg-tape px-4 py-0.5 font-label text-sm font-medium text-tape-ink [clip-path:polygon(0_0,3px_25%,0_50%,3px_75%,0_100%,100%_100%,calc(100%-3px)_75%,100%_50%,calc(100%-3px)_25%,100%_0)]">{demo.mine}</h3>

      <div className="mt-4 grid gap-3">
        <div className={`${workshopCard} ${onlyWhen(part === "progress")}`}>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={progressId} className="text-sm font-semibold">
              {demo.progress}
            </label>
            <bdi className="font-label text-sm tabular-nums">{progress}%</bdi>
          </div>
          <input
            id={progressId}
            type="range"
            min="0"
            max="100"
            step="5"
            value={progress}
            onChange={(event) => onProgress(Number(event.target.value), event.timeStamp)}
            className={`mt-3 block w-full cursor-pointer accent-[var(--tape)] ${workshopFocus}`}
          />
          <p className="mt-2 text-xs leading-5 text-soft">{demo.progressHint}</p>
        </div>

        <form onSubmit={submit} className={`${workshopCard} ${onlyWhen(part === "skills")}`}>
          <label htmlFor={skillId} className="text-sm font-semibold">
            {demo.skills}
          </label>
          <div className="mt-2.5 flex gap-2">
            <input
              id={skillId}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={24}
              // An empty "auto" field would write its Arabic hint from the left.
              dir={name ? "auto" : undefined}
              autoComplete="off"
              disabled={full}
              placeholder={demo.skillPlaceholder}
              className={`min-h-10 min-w-0 flex-1 rounded-md border border-edge bg-black/15 px-3 text-sm text-ink placeholder:text-soft/90 disabled:border-rule ${workshopFocus}`}
            />
            <button type="submit" disabled={full || !name.trim()} className={`min-h-10 shrink-0 rounded-md bg-ink/90 px-4 text-sm font-semibold text-floor transition-colors hover:bg-ink disabled:opacity-50 ${workshopFocus}`}>
              {demo.add}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-soft">{full ? demo.full : demo.skillsHint}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <li key={skill}>
                <button
                  type="button"
                  onClick={(event) => onSkills(skills.filter((item) => item !== skill), event.timeStamp, format(demo.removed, { name: skill }))}
                  aria-label={format(demo.remove, { name: skill })}
                  className={`flex min-h-8 items-center gap-2 rounded border border-rule bg-floor/70 px-2.5 text-xs transition-colors hover:border-danger hover:text-danger ${workshopFocus}`}
                >
                  <bdi>{skill}</bdi>
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        </form>

        <div className={`${workshopCard} ${onlyWhen(part === "questions")}`}>
          <h4 className="text-sm font-semibold">{demo.questions}</h4>
          <ol className="mt-2.5 grid gap-1.5">
            {questions.map((id, index) => (
              <motion.li key={id} layout transition={{ duration: 0.4, ease: EASE }} className="flex items-center gap-2 rounded border border-rule bg-floor/70 ps-3 text-sm">
                <span className="min-w-0 flex-1 truncate py-2">{demo.questionTexts[id]}</span>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={(event) => onQuestions(moveUp(questions, index), event.timeStamp, format(demo.moved, { question: demo.questionTexts[id] }))}
                  aria-label={format(demo.up, { question: demo.questionTexts[id] })}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded text-soft transition-colors hover:text-ink disabled:opacity-30 ${workshopFocus}`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M12 19V5M6 11l6-6 6 6" />
                  </svg>
                </button>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-soft">{demo.note}</p>
    </section>
  );
}

/** The line between the two views, and the light that carries each change across it. */
function Beam({ sent }) {
  const light = "absolute h-3 w-3 rounded-full bg-tape shadow-[0_0_18px_5px_rgb(var(--tape-rgb)/0.55)]";
  const travel = { duration: 0.55, ease: "easeInOut", opacity: { duration: 0.55, times: [0, 0.15, 0.85, 1] } };
  return (
    <div aria-hidden="true" className="relative min-h-14">
      <span className="absolute inset-y-0 start-1/2 w-px bg-gradient-to-b from-tape/70 to-cyan/70 lg:hidden" />
      <span className="absolute inset-x-0 top-1/2 hidden h-px bg-gradient-to-r from-tape/70 to-cyan/70 rtl:bg-gradient-to-l lg:block" />
      {sent > 0 && (
        <>
          <span className="absolute inset-y-0 start-1/2 lg:hidden">
            <motion.span key={sent} initial={{ top: "0%", opacity: 0 }} animate={{ top: "100%", opacity: [0, 1, 1, 0] }} transition={travel} className={`${light} -ms-1.5 -mt-1.5`} />
          </span>
          <span className="absolute inset-x-0 top-1/2 hidden lg:block">
            <motion.span key={sent} initial={{ insetInlineStart: "0%", opacity: 0 }} animate={{ insetInlineStart: "100%", opacity: [0, 1, 1, 0] }} transition={travel} className={`${light} -ms-1.5 -mt-1.5`} />
          </span>
        </>
      )}
    </div>
  );
}

/** A small copy of the public site, showing what the dashboard says. */
function Site({ demo, part, progress, skills, questions, sent }) {
  const done = progress === 100;
  return (
    <section aria-label={demo.site} className="relative rounded-2xl border border-white/15 bg-deep p-4 sm:p-5">
      {sent > 0 && <motion.span key={sent} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.1, delay: 0.4 }} className="pointer-events-none absolute -inset-px rounded-2xl border-2 border-cyan shadow-[0_0_40px_rgb(var(--accent-cyan-rgb)/0.35)]" />}
      <h3 className="font-label text-sm font-medium text-cyan">{demo.site}</h3>

      <div className="mt-4 grid gap-5">
        <div className={`rounded-xl border border-white/10 bg-[#0B1322] p-4 ${onlyWhen(part === "progress")}`}>
          <p className="text-xs font-semibold text-muted">{demo.menu}</p>
          <div className="mt-2.5 flex min-h-7 items-center justify-between gap-3">
            <span className={`font-bold transition-colors duration-300 ${done ? "text-cyan underline decoration-cyan/40 underline-offset-4" : "text-white"}`}>{demo.project}</span>
            <AnimatePresence mode="popLayout" initial={false}>
              {done ? (
                <motion.span key="open" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 400, damping: 20 }} className="rounded-full bg-cyan px-3 py-0.5 text-xs font-bold text-[#050a15]">
                  {demo.open}
                </motion.span>
              ) : (
                <motion.bdi key="percent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="font-label text-xs tabular-nums text-white/70">
                  {progress}%
                </motion.bdi>
              )}
            </AnimatePresence>
          </div>
          <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <motion.div initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, delay: 0.2, ease: EASE }} className="h-full rounded-full bg-gradient-to-r from-blue to-cyan rtl:bg-gradient-to-l" />
          </div>
        </div>

        <div className={`rounded-xl border border-white/10 bg-[#0B1322] p-4 ${onlyWhen(part === "skills")}`}>
          <p className="text-xs font-semibold text-muted">{demo.skills}</p>
          <ul className="mt-3 flex min-h-[5.25rem] flex-wrap content-start gap-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {skills.map((skill) => (
                <motion.li
                  key={skill}
                  layout
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 380, damping: 24, delay: 0.15 }}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/90"
                >
                  <SkillIcon name={skill} className="h-[1.125rem] w-[1.125rem]" />
                  <bdi>{skill}</bdi>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <div className={`rounded-xl border border-cyan/25 bg-[#0B1322] p-4 ${onlyWhen(part === "questions")}`}>
          <p className="flex items-center gap-2.5 font-bold text-white">
            <CoreBot size={30} />
            {demo.assistant}
          </p>
          <ol className="mt-3 grid gap-2">
            {questions.map((id) => (
              <motion.li key={id} layout transition={{ duration: 0.5, delay: 0.2, ease: EASE }} className="rounded-lg border border-cyan/30 bg-[color-mix(in_srgb,var(--accent-cyan)_9%,#0b1322)] px-3 py-2 text-sm text-white/90">
                {demo.questionTexts[id]}
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
