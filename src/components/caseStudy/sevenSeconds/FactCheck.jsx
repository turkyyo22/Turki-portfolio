"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

import { CLAIMS, checkClaim, traceWords } from "@/lib/caseStudies/sevenSeconds";
import { EASE, Reveal, SmallMotion } from "../motionKit";
import { creamClass, paperClass } from "./brand";

const SCAN = 1.1;

const VERDICT = {
  held: { stamp: "border-[#b3261e] text-[#b3261e]", text: "text-rose-300", icon: "M6 6l12 12M18 6 6 18" },
  passes: { stamp: "border-[#1f7a4d] text-[#1f7a4d]", text: "text-cyan", icon: "M5 12.5 10 17.5 19 7" },
  unsure: { stamp: "border-[#96531f] text-[#96531f]", text: "text-amber-300", icon: "M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2.2M12 18h.01" },
};

/** The visitor picks a change to a CV, and the check reads it against what the person wrote. */
export default function FactCheck({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const [claim, setClaim] = useState(CLAIMS[0]);
  const text = copy.claims[claim.id];
  const verdict = checkClaim(claim, text.wrote, text.says);

  return (
    <>
      <Reveal amount={0.1}>
        <div role="group" aria-label={copy.pick} className="flex flex-wrap gap-2 sm:gap-3">
          {CLAIMS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === claim.id}
              onClick={() => setClaim(option)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors sm:text-base ${option.id === claim.id ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
            >
              {copy.claims[option.id].name}
            </button>
          ))}
        </div>

        <SmallMotion>
          <div ref={ref} className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
            <div key={`lines-${claim.id}`} className={`relative grid content-start gap-5 overflow-hidden rounded-3xl p-5 sm:p-8 ${creamClass}`}>
              {seen && <CheckedLines copy={copy} claim={claim} text={text} verdict={verdict} />}
            </div>
            <Gates key={`gates-${claim.id}`} copy={copy} verdict={verdict} why={text.why} playing={seen} />
          </div>
        </SmallMotion>
      </Reveal>

      <div className="mt-20">
        <h3 className="text-balance text-3xl font-bold leading-tight md:text-5xl md:leading-[1.2] rtl:md:leading-[1.35]">
          {copy.pattern.map((line, index) => (
            <motion.span
              key={line}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.6, delay: index * 0.35, ease: EASE }}
              className={`block ${["text-white/55", "text-white/80", "text-cyan"][index]}`}
            >
              {line}
            </motion.span>
          ))}
        </h3>
        <Reveal delay={0.3}>
          <p className="mt-6 max-w-2xl text-pretty leading-relaxed text-muted md:text-lg">{copy.patternText}</p>
        </Reveal>
      </div>
    </>
  );
}

function CheckedLines({ copy, claim, text, verdict }) {
  const label = "text-sm font-semibold text-[#5d5d55]";
  return (
    <>
      <div>
        <p className={label}>{copy.wrote}</p>
        <p className={`mt-2 px-5 py-4 text-2xl font-bold sm:text-3xl ${paperClass}`}>
          <bdi>{text.wrote}</bdi>
        </p>
      </div>
      <div>
        <p className={label}>{copy.says}</p>
        <motion.div initial={{ y: -46, rotate: -2, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16 }} className={`relative mt-2 overflow-hidden px-5 pb-16 pt-4 ${paperClass}`}>
          <p className="flex flex-wrap gap-x-2 gap-y-1 text-2xl font-bold sm:text-3xl">
            {claim.traceable ? traceWords(text.wrote, text.says).map((word, index) => <Word key={word.text} word={word} index={index} />) : <span className="px-1">{text.says}</span>}
          </p>
          {/* The check reads the line from its first word to its last. */}
          <motion.span
            aria-hidden="true"
            initial={{ insetInlineStart: "-12%", opacity: 1 }}
            animate={{ insetInlineStart: "104%", opacity: 1 }}
            transition={{ duration: SCAN, delay: 0.35, ease: "easeInOut" }}
            className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-[#c4783a]/45 to-transparent"
          />
          <motion.span
            initial={{ opacity: 0, scale: 2.6, rotate: -22 }}
            animate={{ opacity: 1, scale: 1, rotate: -5 }}
            transition={{ type: "spring", stiffness: 340, damping: 19, delay: SCAN + 0.45, opacity: { duration: 0.1, delay: SCAN + 0.45 } }}
            className={`absolute bottom-3 end-5 rounded-md border-[3px] px-3 py-0.5 text-lg font-bold ${VERDICT[verdict].stamp}`}
          >
            {copy.verdicts[verdict]}
          </motion.span>
        </motion.div>
      </div>
    </>
  );
}

/** A word of the new line, marked as the scan passes it: traced, or made up. */
function Word({ word, index }) {
  const { text, found } = word;
  const delay = 0.6 + index * 0.25;
  return (
    <motion.bdi
      initial={{ backgroundColor: "rgba(255,255,255,0)", color: "#1f1f1c" }}
      animate={{
        backgroundColor: found ? "rgba(31,122,77,0.14)" : "rgba(179,38,30,0.14)",
        color: found ? "#1b4d3e" : "#b3261e",
        x: found ? 0 : [0, -5, 5, -3, 3, 0],
      }}
      transition={{ duration: 0.35, delay }}
      className={`rounded px-1.5 underline decoration-[3px] underline-offset-[6px] ${found ? "decoration-[#1f7a4d]" : "decoration-[#b3261e] decoration-wavy"}`}
    >
      {text}
    </motion.bdi>
  );
}

/** The three checks a line meets, and how far this one gets. */
function Gates({ copy, verdict, why, playing }) {
  const states = { code: verdict, ai: "off", person: verdict === "held" ? "away" : "reached" };
  return (
    <div className="flex flex-col">
      <ol className="relative space-y-3">
        {["code", "ai", "person"].map((id, index) => {
          const { title, text, tag } = copy.gates[id];
          const state = states[id];
          const lit = playing && state !== "away" && state !== "off";
          return (
            <motion.li
              key={id}
              initial={{ opacity: 0.45 }}
              animate={{ opacity: lit ? 1 : 0.55 }}
              transition={{ duration: 0.4, delay: SCAN + 0.3 + index * 0.35 }}
              className={`flex items-center gap-4 rounded-2xl border px-4 py-3.5 ${state === "off" ? "border-dashed border-white/35" : "border-white/15 bg-white/[0.04]"}`}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-white/25">
                {id === "code" && playing && (
                  <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 15, delay: SCAN + 0.5 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={`h-6 w-6 ${VERDICT[verdict].text}`} aria-hidden="true">
                    <path d={VERDICT[verdict].icon} />
                  </motion.svg>
                )}
                {id === "ai" && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border-2 border-white/50" />}
                {id === "person" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6 text-white" aria-hidden="true">
                    <circle cx="12" cy="8.5" r="3.6" />
                    <path d="M4.5 20c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" strokeLinecap="round" />
                  </svg>
                )}
              </span>
              <span>
                <span className="block font-bold text-white">{title}</span>
                <span className="block text-sm text-white/75">{text}</span>
                {tag && <span className="mt-0.5 block text-sm font-semibold text-amber-300">{tag}</span>}
              </span>
            </motion.li>
          );
        })}
      </ol>
      <motion.p aria-live="polite" initial={{ opacity: 0, y: 10 }} animate={playing ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.4, delay: SCAN + 0.7 }} className="mt-5 text-pretty leading-relaxed text-white md:text-lg">
        {why}
      </motion.p>
    </div>
  );
}
