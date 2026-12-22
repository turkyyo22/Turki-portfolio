"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useInView, useScroll, useSpring } from "framer-motion";

import { FILE_MOVES, LINES_REMOVED, PHASES, SCREENS_REBUILT, filesByFolder } from "@/lib/caseStudies/munset";
import { CountUp, EASE, Reveal, SmallMotion, cardClass, litClass } from "./motionKit";

export default function RoleSection({ copy }) {
  return (
    <>
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <ProjectTimeline copy={copy} />
        {/* Stays beside the timeline while it scrolls. */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={0.1} className={cardClass}>
            <h3 className="text-xl font-bold text-white">{copy.backendTitle}</h3>
            <p className="mt-3 leading-relaxed text-muted">{copy.backend}</p>
          </Reveal>
        </div>
      </div>
      <div className="mt-20 grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <FileShuffle copy={copy} />
        <OneTheme copy={copy} />
      </div>
    </>
  );
}

/** The project's phases on a line that draws itself as you scroll, with Turki's tasks in each. */
function ProjectTimeline({ copy }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });

  return (
    <div>
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h3 className="text-2xl font-bold text-white">{copy.timelineTitle}</h3>
          <p className="flex items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="h-3 w-3 rounded border border-cyan/60 bg-cyan/20" />
            {copy.mineLabel}
          </p>
        </div>
      </Reveal>
      <ol ref={ref} className="relative mt-9 space-y-9 ps-9">
        <span aria-hidden="true" className="absolute inset-y-1.5 w-px bg-white/15 [inset-inline-start:7px]" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: drawn }}
          className="absolute inset-y-1.5 w-[3px] origin-top rounded-full bg-gradient-to-b from-cyan to-blue [inset-inline-start:6px]"
        />
        <SmallMotion>
          {PHASES.map(({ id, mine }) => (
            <li key={id} className="relative">
              <motion.span
                aria-hidden="true"
                className="absolute top-1.5 h-4 w-4 rounded-full border-[3px] border-cyan bg-deep [inset-inline-start:-36px]"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -30% 0px" }}
                transition={{ type: "spring", stiffness: 320, damping: 16 }}
              />
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h4 className="text-lg font-bold text-white">{copy.phases[id].title}</h4>
                <p className="text-sm text-muted">{copy.phases[id].date}</p>
              </div>
              {mine.length > 0 && (
                <ul aria-label={copy.mineLabel} className="mt-3 flex flex-wrap gap-2">
                  {mine.map((task, index) => (
                    <motion.li
                      key={task}
                      className="rounded-lg border border-cyan/40 bg-cyan/10 px-3 py-1.5 text-sm font-semibold text-white"
                      initial={{ opacity: 0, scale: 0.7 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, margin: "0px 0px -25% 0px" }}
                      transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 + index * 0.1 }}
                    >
                      {copy.tasks[task]}
                    </motion.li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </SmallMotion>
      </ol>
      <p className="mt-8 text-xs leading-relaxed text-muted">{copy.timelineNote}</p>
    </div>
  );
}

const LAYOUTS = { before: filesByFolder("from"), after: filesByFolder("to") };

/** The 24 files flying from their old folders to the new ones, and back. */
function FileShuffle({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [side, setSide] = useState("before");

  // Shows the old folders for a moment, then moves the files once by itself.
  useEffect(() => {
    if (!seen) return undefined;
    const id = window.setTimeout(() => setSide("after"), 1400);
    return () => window.clearTimeout(id);
  }, [seen]);

  return (
    <Reveal amount={0.1} className={cardClass}>
      <div ref={ref}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h3 className="text-xl font-bold text-white">{copy.filesTitle}</h3>
          <SmallMotion>
            <div role="group" aria-label={copy.filesTitle} className="inline-flex rounded-lg border border-white/15 p-0.5">
              {["before", "after"].map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={side === id}
                  onClick={() => setSide(id)}
                  className={`relative rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${side === id ? "text-[#050a15]" : "text-white/75 hover:text-white"}`}
                >
                  {side === id && <motion.span layoutId="file-side" className="absolute inset-0 rounded-md bg-cyan" transition={{ type: "spring", stiffness: 320, damping: 30 }} />}
                  <span className="relative">{copy[id]}</span>
                </button>
              ))}
            </div>
          </SmallMotion>
        </div>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{copy.filesText}</p>

        {/* Both arrangements share one grid cell, so the card keeps the height of the taller one. */}
        <div dir="ltr" className="mt-6 grid">
          {["before", "after"].map((id) => (
            <div key={id} aria-hidden="true" className="invisible [grid-area:1/1]">
              <Folders folders={LAYOUTS[id]} />
            </div>
          ))}
          <SmallMotion>
            <LayoutGroup id="file-moves">
              <div className="[grid-area:1/1]">
                <Folders folders={LAYOUTS[side]} live />
              </div>
            </LayoutGroup>
          </SmallMotion>
        </div>
      </div>
    </Reveal>
  );
}

const FILE_ORDER = Object.fromEntries(FILE_MOVES.map((file, index) => [file.name, index]));
const fileClass = `block rounded-md border border-cyan/30 ${litClass} px-2 py-1 font-mono text-[11px] leading-tight text-white/90`;

function Folders({ folders, live = false }) {
  return (
    <ul className="gap-3 sm:columns-2">
      {folders.map(({ folder, files }) => (
        <li key={folder} className="mb-3 break-inside-avoid rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <p className="flex items-center justify-between gap-2 font-mono text-xs font-bold text-white/75">
            <span>{folder}/</span>
            <span className="font-normal text-muted">{files.length}</span>
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {files.map((file) => (
              <li key={file}>
                {live ? (
                  <motion.span
                    layoutId={file}
                    className={fileClass}
                    transition={{ type: "spring", stiffness: 110, damping: 18, delay: FILE_ORDER[file] * 0.025 }}
                  >
                    {file}
                  </motion.span>
                ) : (
                  <span className={fileClass}>{file}</span>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

// The "before" look of each drawn screen: its own colour and its own corners.
const MIXED = ["#E8590C", "#8B5CF6", "#0EA5A4", "#DB2777", "#65A30D", "#2563EB", "#D97706", "#64748B", "#DC2626", "#7C3AED", "#0891B2"].map((color, index) => ({
  color,
  radius: [2, 14, 6, 0, 10, 16, 4, 12, 0, 8, 3][index],
  tilt: ((index * 37) % 13) - 6,
}));

/** Eleven drawn screens, each with its own look, snapping to one shared theme. */
function OneTheme({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.7 });
  const [unified, setUnified] = useState(false);

  useEffect(() => {
    if (!seen) return undefined;
    const id = window.setTimeout(() => setUnified(true), 1300);
    return () => window.clearTimeout(id);
  }, [seen]);

  return (
    <Reveal delay={0.1} className={cardClass}>
      <h3 className="text-xl font-bold text-white">{copy.screensTitle}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy.screensText}</p>
      <SmallMotion>
        <div ref={ref} aria-hidden="true" className="mt-6 grid grid-cols-6 gap-2.5">
          {MIXED.slice(0, SCREENS_REBUILT).map(({ color, radius, tilt }, index) => {
            const transition = { type: "spring", stiffness: 160, damping: 17, delay: index * 0.05 };
            const skin = (
              <>
                <span className="block h-1/3 bg-current" />
                <span className="mx-1 mt-1 block h-[3px] rounded bg-white/50" />
                <span className="mx-1 mt-1 block h-[3px] w-1/2 rounded bg-white/30" />
              </>
            );
            return (
              <motion.span
                key={color}
                className="relative block aspect-[9/16] overflow-hidden border border-white/20 bg-[#0d1626]"
                initial={false}
                animate={{ rotate: unified ? 0 : tilt, borderRadius: unified ? 7 : radius }}
                transition={transition}
              >
                <span className="absolute inset-0" style={{ color }}>
                  {skin}
                </span>
                <motion.span
                  className="absolute inset-0 bg-[#0d1626] text-cyan"
                  initial={false}
                  animate={{ clipPath: unified ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)" }}
                  transition={{ duration: 0.5, delay: index * 0.05, ease: EASE }}
                >
                  {skin}
                </motion.span>
              </motion.span>
            );
          })}
        </div>
      </SmallMotion>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted">
          <span dir="ltr" className="block text-3xl font-bold leading-tight text-white rtl:text-right">
            <CountUp value={LINES_REMOVED} />+
          </span>
          {copy.linesLabel}
        </p>
        <button
          type="button"
          onClick={() => setUnified((value) => !value)}
          className="rounded-lg border border-cyan/40 px-3.5 py-2 text-xs font-bold text-cyan transition-colors hover:bg-cyan/15 active:scale-95"
        >
          {unified ? copy.scatter : copy.unify}
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">{copy.screensNote}</p>
    </Reveal>
  );
}
