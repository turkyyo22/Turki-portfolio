"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import { PDFS, PDF_FIXES, PDF_LINES, cleanLine, findInPdf } from "@/lib/caseStudies/sevenSeconds";
import { Reveal, SmallMotion } from "../motionKit";
import { creamClass, paperClass } from "./brand";

/** An Arabic PDF seen by people and read by software. The visitor searches it, then repairs it. */
export default function ArabicPdf({ copy, lang }) {
  const [query, setQuery] = useState(PDF_LINES[0]);
  const [fixes, setFixes] = useState([]);
  const found = findInPdf(cleanLine(query), fixes);
  const toggle = (fix) => setFixes((now) => (now.includes(fix) ? now.filter((item) => item !== fix) : [...now, fix]));

  return (
    <SmallMotion>
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <Reveal className={`relative max-h-[22rem] overflow-hidden rounded-3xl p-5 sm:p-7 lg:sticky lg:top-28 lg:max-h-none lg:self-start ${creamClass}`}>
          <h3 className="font-bold text-[#1b4d3e]">{copy.looks}</h3>
          <Image src={PDFS.ar.src} alt={copy.pdfAlt} width={PDFS.ar.width} height={PDFS.ar.height} sizes="(max-width: 1024px) 85vw, 420px" className={`mt-4 h-auto w-full ${paperClass}`} />
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col gap-6">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0B1322]">
            <h3 className="border-b border-white/10 px-5 py-3.5 font-bold text-white sm:px-7">{copy.reads}</h3>
            <ul lang="ar" dir="rtl" className="px-5 py-5 text-2xl font-semibold leading-[2.1] text-white sm:px-7 sm:text-3xl sm:leading-[2]">
              {PDF_LINES.map((line) => (
                <ReadLine key={line.id} line={line} fixed={fixes.includes(line.fix)} hit={line === query && found} />
              ))}
            </ul>
            <div className="border-t border-white/10 bg-black/25 px-5 py-5 sm:px-7">
              <div className="flex flex-wrap items-center gap-2">
                <p className="me-1 text-sm font-semibold text-muted">{copy.search}</p>
                {PDF_LINES.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    aria-pressed={line === query}
                    onClick={() => setQuery(line)}
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${line === query ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
                  >
                    <bdi lang="ar">{cleanLine(line)}</bdi>
                    {lang === "en" && <span className="ms-2 font-normal opacity-75">{copy.words[line.id]}</span>}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-4 h-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={`${query.id}-${found}`}
                    initial={{ opacity: 0, x: found ? 0 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ type: "spring", stiffness: 600, damping: 12 }}
                    className={`flex items-center gap-2.5 text-lg font-bold ${found ? "text-cyan" : "text-rose-300"}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                      <path d={found ? "M5 12.5 10 17.5 19 7" : "M6 6l12 12M18 6 6 18"} />
                    </svg>
                    {found ? copy.found : copy.missing}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">{copy.fixesTitle}</h3>
            <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
              {PDF_FIXES.map((fix) => (
                <li key={fix}>
                  <button type="button" role="switch" aria-checked={fixes.includes(fix)} onClick={() => toggle(fix)} className="group flex w-full items-center gap-4 py-4 text-start">
                    <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-300 ${fixes.includes(fix) ? "justify-end bg-cyan" : "justify-start bg-white/20 group-hover:bg-white/30"}`}>
                      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className="h-5 w-5 rounded-full bg-white shadow" />
                    </span>
                    <span>
                      <span className="block font-bold text-white">{copy.fixes[fix].title}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted sm:text-base">{copy.fixes[fix].text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
      <Reveal>
        <p className="mt-10 max-w-3xl text-pretty leading-relaxed text-white/90 md:text-lg">{copy.after}</p>
      </Reveal>
    </SmallMotion>
  );
}

/** A line of the file's text. What does not belong in it is lit in red until its fix is on. */
function ReadLine({ line, fixed, hit }) {
  const [before, extra, after] = line.parts;
  return (
    <li>
      <span className={`rounded-md px-1.5 py-0.5 transition-colors duration-300 ${hit ? "bg-cyan/25" : ""}`}>
        {fixed ? (
          <motion.span initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {cleanLine(line)}
          </motion.span>
        ) : (
          <>
            {before}
            <span className="rounded-sm bg-rose-500/45 text-rose-100 shadow-[0_0_16px_rgb(244_63_94/0.6)]">{extra === " " ? "\u00a0\u00a0" : extra}</span>
            {after}
          </>
        )}
      </span>
    </li>
  );
}
