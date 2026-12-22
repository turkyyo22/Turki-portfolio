"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";

import { COUNTS, LEADS, NEVER, PULL_REQUESTS, TIMELINE } from "@/lib/caseStudies/sevenSeconds";
import { format } from "@/lib/i18n";
import { CountUp, EASE, Reveal, SmallMotion, cardClass } from "../motionKit";

const DECISIONS = COUNTS.find(({ id }) => id === "decisions").value;

/** What Turki leads, how the AI agents were kept in check, and how the months went. */
export default function RoleRules({ copy, decisionsLabel }) {
  return (
    <>
      <h3 className="sr-only">{copy.leadsTitle}</h3>
      <ul className="border-t border-white/15">
        {LEADS.map((id, index) => (
          <motion.li
            key={id}
            initial={{ opacity: 0, x: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
            className="group relative overflow-hidden border-b border-white/15 py-5 text-xl font-bold leading-snug text-white md:py-6 md:text-3xl md:leading-snug"
          >
            <span aria-hidden="true" className="absolute inset-0 scale-x-0 bg-cyan/10 transition-transform duration-500 ease-out group-hover:scale-x-100 ltr:origin-left rtl:origin-right" />
            <span className="relative block transition-transform duration-500 ease-out ltr:group-hover:translate-x-4 rtl:group-hover:-translate-x-4">{copy.leads[id]}</span>
          </motion.li>
        ))}
      </ul>

      <div className="mt-20 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <Reveal>
            <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.agentsTitle}</h3>
            <p className="mt-3 text-pretty leading-relaxed text-muted md:text-lg">{format(copy.agentsText, { agents: PULL_REQUESTS.byAgents, merged: PULL_REQUESTS.merged })}</p>
          </Reveal>
          <PullRequests note={copy.squares} />
        </div>
        <Reveal delay={0.1} className={cardClass}>
          <h3 className="text-xl font-bold text-white">{copy.neverTitle}</h3>
          <SmallMotion>
            <ul className="mt-5 space-y-3.5">
              {NEVER.map((id, index) => (
                <li key={id} className="flex items-center gap-4 text-white md:text-lg">
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0, rotate: -120 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.25 + index * 0.12 }}
                    className="h-7 w-7 shrink-0 text-rose-400"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                      <circle cx="12" cy="12" r="9" />
                      <path d="m5.8 5.8 12.4 12.4" />
                    </svg>
                  </motion.span>
                  {copy.never[id]}
                </li>
              ))}
            </ul>
          </SmallMotion>
          <p className="mt-6 border-t border-white/10 pt-5 text-pretty leading-relaxed text-muted">{copy.neverText}</p>
        </Reveal>
      </div>

      <Timeline copy={copy} />

      <Reveal className="mt-20 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
        <p className="shrink-0 font-bold text-cyan">
          <CountUp value={DECISIONS} className="block text-6xl md:text-7xl" />
          <span className="text-white">{decisionsLabel}</span>
        </p>
        <p className="max-w-2xl text-pretty leading-relaxed text-muted md:text-lg">{copy.decisions}</p>
      </Reveal>
    </>
  );
}

/** A square for each merged pull request, lighting up one after another. */
function PullRequests({ note }) {
  return (
    <SmallMotion>
      <motion.div aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.018 }} className="mt-7 grid grid-cols-11 gap-1.5 sm:gap-2">
        {Array.from({ length: PULL_REQUESTS.merged }, (_, index) => (
          <motion.span
            key={index}
            variants={{ hidden: { opacity: 0, scale: 0.2 }, shown: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 420, damping: 17 } } }}
            className={`aspect-square rounded ${index < PULL_REQUESTS.byAgents ? "bg-cyan" : "border-2 border-white/45"}`}
          />
        ))}
      </motion.div>
      <p className="mt-4 text-sm text-muted">{note}</p>
    </SmallMotion>
  );
}

function Timeline({ copy }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  return (
    <div className="mt-20">
      <Reveal>
        <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.timelineTitle}</h3>
      </Reveal>
      <ol ref={ref} className="relative mt-8 space-y-9 ps-9">
        <li aria-hidden="true" className="absolute inset-y-2 start-[7px] w-0.5 list-none bg-white/15">
          <motion.span style={{ scaleY: scrollYProgress }} className="block h-full w-full origin-top bg-cyan" />
        </li>
        {TIMELINE.map((id) => {
          const { date, title, text } = copy.timeline[id];
          return (
            <li key={id} className="relative">
              <SmallMotion>
                <motion.span aria-hidden="true" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, margin: "0px 0px -30% 0px" }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="absolute -start-9 top-1.5 h-4 w-4 rounded-full bg-cyan ring-4 ring-deep" />
              </SmallMotion>
              <Reveal y={16} className="lg:grid lg:grid-cols-[11rem_1fr] lg:gap-8">
                <p className="font-semibold text-cyan">{date}</p>
                <div>
                  <h4 className="text-lg font-bold text-white md:text-xl">{title}</h4>
                  <p className="mt-1 max-w-2xl text-pretty leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
