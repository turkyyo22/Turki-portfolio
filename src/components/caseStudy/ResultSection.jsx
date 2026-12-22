"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import { TEST_CASES, TEST_GROUPS } from "@/lib/caseStudies/munset";
import { CountUp, EASE, Reveal, SmallMotion, cardClass } from "./motionKit";

const TILE_DELAY = 0.032;

export default function ResultSection({ copy }) {
  return (
    <>
      <TestRun copy={copy} />
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
        <Reveal className={cardClass}>
          <h3 className="text-xl font-bold text-white">{copy.honestTitle}</h3>
          <p className="mt-3 leading-relaxed text-muted">{copy.honest}</p>
        </Reveal>
        <Reveal delay={0.1} className={cardClass}>
          <h3 className="text-xl font-bold text-white">{copy.nextTitle}</h3>
          <ul className="mt-4 grid gap-6 sm:grid-cols-3">
            {copy.next.map((item) => (
              <li key={item.title}>
                <h4 className="font-bold text-white">{item.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </>
  );
}

/** The 57 test cases, turning green one by one. */
function TestRun({ copy }) {
  const [run, setRun] = useState(0);
  // Each group starts where the previous one ends, so the checks sweep across the whole card.
  const groups = TEST_GROUPS.map((group, index) => ({
    ...group,
    first: TEST_GROUPS.slice(0, index).reduce((sum, { count }) => sum + count, 0),
  }));

  return (
    <Reveal amount={0.1} className={cardClass}>
      <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
        <div>
          <p className="text-7xl font-bold leading-none text-white md:text-8xl">
            <CountUp key={run} value={TEST_CASES} duration={TEST_CASES * TILE_DELAY} ease="linear" />
          </p>
          <p className="mt-3 text-lg font-bold text-white">{copy.testsTitle}</p>
          <p className="mt-1 max-w-[16rem] text-sm leading-relaxed text-muted">{copy.testsText}</p>
          <button
            type="button"
            onClick={() => setRun((value) => value + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-cyan/40 px-4 py-2 text-sm font-bold text-cyan transition-colors hover:bg-cyan/15 active:scale-95"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="M15.5 7A6.5 6.5 0 1 0 16.5 11M16 3v4h-4" />
            </svg>
            {copy.replay}
          </button>
        </div>

        <SmallMotion>
          <div key={run} className="space-y-6">
            {groups.map(({ id, count, first }) => (
              <div key={id}>
                <p className="flex items-baseline gap-2 text-sm text-muted">
                  <span className="font-semibold text-white">{copy.groups[id]}</span>
                  {count}
                </p>
                <div aria-hidden="true" className="mt-2.5 flex flex-wrap gap-2">
                  {Array.from({ length: count }, (_, index) => (
                    <TestTile key={index} delay={(first + index) * TILE_DELAY} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SmallMotion>
      </div>
    </Reveal>
  );
}

function TestTile({ delay }) {
  const view = { initial: "waiting", whileInView: "passed", viewport: { once: true } };
  return (
    <motion.span {...view} className="relative flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/[0.04]">
      <motion.span
        className="absolute inset-0 rounded-md bg-emerald-400/20 ring-1 ring-inset ring-emerald-400/60"
        variants={{ waiting: { opacity: 0, scale: 0.4 }, passed: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 380, damping: 18, delay } } }}
      />
      <svg viewBox="0 0 20 20" className="relative h-4 w-4 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d="M5 10.5l3.4 3.4L15.5 6.5"
          variants={{
            waiting: { pathLength: 0, opacity: 0 },
            passed: { pathLength: 1, opacity: 1, transition: { duration: 0.3, delay: delay + 0.08, ease: EASE, opacity: { duration: 0.01, delay: delay + 0.08 } } },
          }}
        />
      </svg>
    </motion.span>
  );
}
