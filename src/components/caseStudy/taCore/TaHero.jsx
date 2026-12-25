"use client";

import { ViewTransition, useEffect } from "react";
import { motion } from "framer-motion";

import { askAssistant } from "@/lib/assistant/events";
import { caseStudyTransition } from "@/lib/caseStudies";
import { STACK } from "@/lib/caseStudies/taCore";
import { scrollToId } from "@/lib/smoothScroll";
import { EASE, Reveal, RisingWords } from "../motionKit";
import { TaSeat, TaSpeech, useStage } from "./TaStage";

const BASE = { mood: "happy", hands: "wave", act: "hello" };
const NIGHT_ENDS = 5;
const NIGHT_LINE_AFTER_MS = 7000;

/** T.A fills the opening screen, introduces himself, and is ready to be poked. */
export default function TaHero({ copy, isRtl }) {
  const { status, react } = useStage();

  // Someone reading at 2 am deserves a remark.
  useEffect(() => {
    const now = new Date();
    if (status === "loading" || now.getHours() >= NIGHT_ENDS) return undefined;
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    const id = window.setTimeout(() => react("night", { time }), NIGHT_LINE_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [status, react]);

  return (
    <>
      <header className="grid w-full items-center gap-4 pt-24 lg:min-h-[100svh] lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-6">
        <div className="max-lg:order-2">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="font-label text-sm font-medium uppercase tracking-[0.14em] text-cyan rtl:tracking-normal">
            {copy.eyebrow}
          </motion.p>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.12] text-white sm:text-5xl xl:text-6xl xl:leading-[1.1] rtl:leading-[1.25]">
            <bdi dir="ltr" className="mb-2 block w-fit bg-gradient-to-r from-cyan to-blue bg-clip-text py-1 text-xl text-transparent sm:text-2xl">
              {copy.name}
            </bdi>
            <RisingWords text={copy.title} delay={0.1} />
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }}>
            <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-lg">{copy.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToId("album")}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_20px_rgb(var(--accent-cyan-rgb)/0.3)] transition-all hover:brightness-110 active:scale-95"
              >
                {copy.start}
                <span aria-hidden="true">↓</span>
              </button>
              <button
                type="button"
                onClick={() => askAssistant(copy.askQuestion, { source: "case-study" })}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95"
              >
                <span aria-hidden="true">✦</span>
                {copy.ask}
              </button>
            </div>
          </motion.div>
        </div>

        <div className="flex flex-col items-center">
          <div className="relative z-30 w-full max-w-[24rem] rounded-2xl border border-cyan/35 bg-[#0B1322] px-5 py-4 shadow-[0_0_40px_rgb(var(--accent-cyan-rgb)/0.18)]">
            <TaSpeech id="hero" line={copy.line} className="flex min-h-[3.4rem] items-center justify-center text-balance text-center text-base font-semibold leading-relaxed text-white md:text-lg md:leading-relaxed lg:min-h-[3.8rem]" />
            <span aria-hidden="true" className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-cyan/35 bg-[#0B1322]" />
          </div>
          <ViewTransition name={caseStudyTransition("ta-core")} share="case-morph" default="none">
            <div className="relative w-[min(74vw,19rem)] lg:w-[min(100%,30rem,62svh)]">
              <span aria-hidden="true" className="absolute inset-[16%] rounded-full bg-cyan/15 blur-3xl" />
              <TaSeat id="hero" base={BASE} side={isRtl ? 1 : -1} className="w-full" />
            </div>
          </ViewTransition>
          <p className="-mt-1 text-center text-sm text-muted lg:-mt-4">
            <span className="[@media(pointer:coarse)]:hidden">{copy.hint}</span>
            <span className="hidden [@media(pointer:coarse)]:inline">{copy.hintTouch}</span>
          </p>
        </div>
      </header>

      <Reveal className="mt-14 lg:mt-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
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
