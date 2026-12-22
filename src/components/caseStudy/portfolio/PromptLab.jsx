"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import { PROMPTS } from "@/lib/caseStudies/portfolio";
import { EASE, Reveal, SmallMotion } from "../motionKit";

/** Real prompts, each part marked like a highlighted page, beside what it led to in the site. */
export default function PromptLab({ copy, isRtl }) {
  const [index, setIndex] = useState(0);
  const prompt = PROMPTS[index];
  const text = copy.items[prompt.id];

  return (
    <Reveal amount={0.1}>
      <div role="group" aria-label={copy.pick} className="flex flex-wrap gap-2 sm:gap-3">
        {PROMPTS.map(({ id }, position) => (
          <button
            key={id}
            type="button"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className={`rounded-xl border px-4 py-2.5 text-start transition-colors ${position === index ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
          >
            <span className="block text-sm font-bold sm:text-base">{copy.items[id].name}</span>
            <span className="block text-xs opacity-75">{copy.items[id].date}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0B1322]/80 backdrop-blur-md">
        <div className="hidden border-b border-white/10 text-sm font-semibold text-muted lg:grid lg:grid-cols-[1.2fr_1fr]">
          <p className="px-7 py-3">{copy.promptLabel}</p>
          <p className="px-7 py-3">{copy.ledTo}</p>
        </div>
        <SmallMotion>
          <ol key={prompt.id}>
            {prompt.parts.map((kind, position) => (
              <PromptPart key={position} kind={copy.kinds[kind]} part={text.parts[position]} position={position} ledTo={copy.ledTo} isRtl={isRtl} />
            ))}
          </ol>
        </SmallMotion>
      </div>
    </Reveal>
  );
}

/** One part: a highlighter sweeps over the words, then the result lights up. */
function PromptPart({ kind, part, position, ledTo, isRtl }) {
  const delay = 0.15 + position * 0.12;
  return (
    <motion.li initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.5 }} className="border-b border-white/10 last:border-0 lg:grid lg:grid-cols-[1.2fr_1fr]">
      <div className="bg-black/25 px-5 py-5 sm:px-7 sm:py-6">
        <span className="inline-block rounded-md border border-cyan/40 px-2 py-0.5 text-xs font-bold text-cyan">{kind}</span>
        <p className="mt-3 text-pretty text-lg font-semibold leading-loose text-white [overflow-wrap:anywhere]">
          <motion.span
            variants={{ hidden: { backgroundSize: "0% 100%" }, shown: { backgroundSize: "100% 100%", transition: { duration: 0.9, delay, ease: "easeInOut" } } }}
            style={{ backgroundImage: "linear-gradient(rgb(var(--accent-cyan-rgb) / 0.22), rgb(var(--accent-cyan-rgb) / 0.22))", backgroundPosition: isRtl ? "right" : "left" }}
            className="box-decoration-clone rounded-sm bg-no-repeat px-1 py-0.5"
          >
            {part.text}
          </motion.span>
        </p>
      </div>
      <motion.div
        variants={{ hidden: { opacity: 0, x: isRtl ? 24 : -24 }, shown: { opacity: 1, x: 0, transition: { duration: 0.6, delay: delay + 0.6, ease: EASE } } }}
        className="flex items-start gap-3 px-5 pb-6 pt-4 sm:px-7 lg:items-center lg:py-6"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 h-5 w-5 shrink-0 stroke-cyan max-lg:rotate-90 lg:mt-0 lg:rtl:-scale-x-100">
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
        <p className="leading-relaxed text-white/90">
          <span className="sr-only">{ledTo}: </span>
          {part.effect}
        </p>
      </motion.div>
    </motion.li>
  );
}
