"use client";

import { ViewTransition, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { askAssistant } from "@/lib/assistant/events";
import { caseStudyTransition } from "@/lib/caseStudies";
import { scrollToId } from "@/lib/smoothScroll";
import { EASE, Reveal, RisingWords } from "../motionKit";
import DriveScene from "./DriveScene";

const STACK = ["HTML", "CSS", "JavaScript", "Firebase Auth", "Cloud Firestore"];

export default function QuickCarHero({ copy, isRtl }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <>
      <header ref={ref} className="relative flex min-h-[100svh] w-full flex-col justify-between pt-24 lg:pt-28">
        <motion.div style={{ y: drift, opacity: fade }} className="my-auto pb-6 text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-sm font-semibold uppercase tracking-widest text-cyan rtl:tracking-normal"
          >
            {copy.eyebrow}
          </motion.p>
          <h1 className="mx-auto mt-4 max-w-5xl text-balance text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12] rtl:lg:text-6xl rtl:lg:leading-[1.15]">
            <bdi className="mb-2 block bg-gradient-to-r from-cyan to-blue bg-clip-text py-1 text-xl text-transparent sm:text-2xl">{copy.name}</bdi>
            <RisingWords text={copy.title} delay={0.1} />
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }}>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted md:text-lg">{copy.lead}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => askAssistant(copy.askQuestion, { source: "case-study" })}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_20px_rgb(var(--accent-cyan-rgb)/0.3)] transition-all hover:brightness-110 active:scale-95"
              >
                <span aria-hidden="true">✦</span>
                {copy.ask}
              </button>
              <button
                type="button"
                onClick={() => scrollToId("journey")}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95"
              >
                {copy.scroll}
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* The road runs from one edge of the screen to the other. */}
        <ViewTransition name={caseStudyTransition("car-rental")} share="case-morph" default="none">
          <div className="mx-[calc(50%-50vw)]">
            <DriveScene copy={copy} isRtl={isRtl} />
          </div>
        </ViewTransition>
      </header>

      <Reveal className="mt-10">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-[0.7fr_1.4fr_0.8fr_1.3fr]">
          {copy.facts.map((fact) => (
            <div key={fact.label} className="border-s-2 border-cyan/50 ps-4">
              <dt className="text-xs text-muted">{fact.label}</dt>
              <dd className="mt-1 text-sm font-semibold leading-snug text-white sm:text-base">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ul aria-label={copy.stackLabel} className="mt-7 flex flex-wrap gap-2">
          {STACK.map((name) => (
            <li key={name} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-label text-[11px] text-white/70">
              <bdi>{name}</bdi>
            </li>
          ))}
        </ul>
      </Reveal>
    </>
  );
}
