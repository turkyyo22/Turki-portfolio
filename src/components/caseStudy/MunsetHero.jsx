"use client";

import { ViewTransition, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { askAssistant } from "@/lib/assistant/events";
import { caseStudyTransition } from "@/lib/caseStudies";
import { REPO_URL } from "@/lib/caseStudies/munset";
import { scrollToId } from "@/lib/smoothScroll";
import MunsetLogo from "./MunsetLogo";
import { EASE, RisingWords, SmallMotion } from "./motionKit";

const secondaryButton =
  "inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95";

const STACK = ["Flutter", "Dart", "FastAPI", "OpenAI API", "Supabase", "ChromaDB"];

export default function MunsetHero({ copy }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The hero drifts back as the story begins. Skipped with reduced motion.
  const drift = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <header ref={ref} className="relative flex min-h-[100svh] w-full items-center pb-24 pt-24 lg:pt-20">
      <motion.div style={{ y: drift, opacity: fade }} className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="order-2 lg:order-1">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-sm font-semibold uppercase tracking-widest text-cyan rtl:tracking-normal"
          >
            {copy.eyebrow}
          </motion.p>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[3.3rem] lg:leading-[1.12] rtl:lg:text-6xl rtl:lg:leading-[1.12]">
            <span className="mb-2 block bg-gradient-to-r from-cyan to-blue bg-clip-text py-1 text-xl text-transparent sm:text-2xl rtl:bg-gradient-to-l">
              {copy.name}
            </span>
            <RisingWords text={copy.title} delay={0.1} />
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
          >
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">{copy.lead}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">{copy.note}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => askAssistant(copy.askQuestion, { source: "case-study" })}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_20px_rgb(var(--accent-cyan-rgb)/0.3)] transition-all hover:brightness-110 active:scale-95"
              >
                <span aria-hidden="true">✦</span>
                {copy.ask}
              </button>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                {copy.code}
              </a>
            </div>

            <dl className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-5">
              {copy.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-muted">{fact.label}</dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-white">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <ul aria-label={copy.stackLabel} className="mt-5 flex max-w-xl flex-wrap gap-2">
              {STACK.map((name) => (
                <li key={name} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-label text-[11px] text-white/70">
                  <bdi>{name}</bdi>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="order-1 flex justify-center lg:order-2">
          <BreathingLogo copy={copy} />
        </div>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => scrollToId("problem")}
        style={{ opacity: fade }}
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold text-white/60 transition-colors hover:text-cyan"
      >
        {copy.scroll}
        <span aria-hidden="true" className="flex h-8 w-5 justify-center rounded-full border border-current pt-1.5">
          <span className="explore-wheel h-1.5 w-1 rounded-full bg-cyan" />
        </span>
      </motion.button>
    </header>
  );
}

// The breathing exercise in the app's task library: in 4 s, hold 2 s, out 6 s.
const BREATH = [
  { id: "in", seconds: 4, scale: 1 },
  { id: "hold", seconds: 2, scale: 1 },
  { id: "out", seconds: 6, scale: 0.78 },
];
const RINGS = [
  { size: "100%", opacity: 0.16, lag: 0.3 },
  { size: "82%", opacity: 0.28, lag: 0.15 },
  { size: "64%", opacity: 0.45, lag: 0 },
];

/** The logo inside rings that breathe at the rhythm of the app's own exercise. */
function BreathingLogo({ copy }) {
  const ref = useRef(null);
  const visible = useInView(ref);
  const [index, setIndex] = useState(0);
  const phase = BREATH[index];

  useEffect(() => {
    if (!visible) return undefined;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % BREATH.length), phase.seconds * 1000);
    return () => window.clearTimeout(id);
  }, [visible, phase]);

  return (
    <ViewTransition name={caseStudyTransition("munset")} share="case-morph" default="none">
      <div ref={ref} className="relative aspect-square w-[min(74vw,19rem)] sm:w-80 lg:w-[27rem]">
        <SmallMotion>
          <div aria-hidden="true" className="absolute inset-0">
            {RINGS.map((ring) => (
              <motion.span
                key={ring.size}
                className="absolute left-1/2 top-1/2 rounded-full border border-cyan bg-cyan/[0.03]"
                style={{ width: ring.size, height: ring.size, x: "-50%", y: "-50%", opacity: ring.opacity }}
                initial={{ scale: 0.78 }}
                animate={{ scale: phase.scale }}
                transition={{ duration: phase.seconds - ring.lag, delay: ring.lag, ease: "easeInOut" }}
              />
            ))}
          </div>
        </SmallMotion>
        <MunsetLogo label={copy.logoAlt} className="absolute left-1/2 top-[46%] w-[52%] -translate-x-1/2 -translate-y-1/2 text-white" />
        <p title={copy.breath.hint} className="absolute inset-x-0 top-[66%] text-center text-sm font-semibold text-cyan">
          <span className="sr-only">{copy.breath.hint}</span>
          <motion.span key={phase.id} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="block">
            {copy.breath[phase.id]}
          </motion.span>
        </p>
      </div>
    </ViewTransition>
  );
}
