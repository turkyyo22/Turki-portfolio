"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

import { BUILT, COUNTS, IN_REVIEW, LESSONS, TICKETS, TO_DO } from "@/lib/caseStudies/sevenSeconds";
import { format } from "@/lib/i18n";
import { CountUp, EASE, Reveal, SmallMotion, cardClass } from "../motionKit";

/** Where the project stands: its numbers, what is built, what is left, and what it taught. */
export default function StatusBoard({ copy }) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {COUNTS.map(({ id, value }, index) => (
          <Reveal key={id} delay={index * 0.08} className="flex flex-col border-t-2 border-cyan/50 pt-4">
            <dt className="order-2 mt-1 text-pretty text-sm leading-relaxed text-muted sm:text-base">{copy.counts[id]}</dt>
            <dd className="text-5xl font-bold text-white md:text-6xl">
              <CountUp value={value} />
            </dd>
          </Reveal>
        ))}
      </dl>

      <div className="mt-16 grid items-start gap-6 lg:grid-cols-2">
        <Reveal className={cardClass}>
          <Checklist title={copy.builtTitle} ids={BUILT} names={copy.built} done />
          <div className="mt-8">
            <Checklist title={copy.reviewTitle} ids={IN_REVIEW} names={copy.review} done />
          </div>
        </Reveal>
        <Reveal delay={0.1} className={cardClass}>
          <Checklist title={copy.todoTitle} ids={TO_DO} names={copy.todo} />
        </Reveal>
      </div>

      <Reveal className="mt-10">
        <h3 className="text-xl font-bold text-white">{format(copy.ticketsTitle, TICKETS)}</h3>
        <SmallMotion>
          <div aria-hidden="true" className="mt-4 flex gap-[3px]">
            {Array.from({ length: TICKETS.planned }, (_, index) => (
              <motion.span
                key={index}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.008, ease: EASE }}
                className={`h-8 min-w-0 flex-1 origin-bottom rounded-sm ${index < TICKETS.closed ? "bg-cyan" : "bg-white/15"}`}
              />
            ))}
          </div>
        </SmallMotion>
        <p className="mt-4 max-w-3xl text-pretty leading-relaxed text-muted">{copy.ticketsText}</p>
      </Reveal>

      <MissedBug copy={copy} />

      <Reveal>
        <h3 className="mt-20 text-2xl font-bold text-white md:text-3xl">{copy.lessonsTitle}</h3>
      </Reveal>
      <ul className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {LESSONS.map((id, index) => (
          <li key={id}>
            <Reveal delay={(index % 2) * 0.1}>
              <h4 className="text-xl font-bold text-cyan md:text-2xl">{copy.lessons[id].title}</h4>
              <p className="mt-2 text-pretty leading-relaxed text-white/85 md:text-lg">{copy.lessons[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

function Checklist({ title, ids, names, done = false }) {
  return (
    <SmallMotion>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <motion.ul initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.2 }} transition={{ staggerChildren: 0.09, delayChildren: 0.15 }} className="mt-4 space-y-3">
        {ids.map((id) => (
          <li key={id} className="flex items-start gap-3 leading-relaxed text-white/90">
            <span aria-hidden="true" className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full ${done ? "bg-cyan text-[#050a15]" : "border-2 border-amber-300/80"}`}>
              {done && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                  <motion.path d="M5 12.5 10 17.5 19 7" variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1, transition: { duration: 0.35 } } }} />
                </svg>
              )}
            </span>
            {names[id]}
          </li>
        ))}
      </motion.ul>
    </SmallMotion>
  );
}

/** The bug between two screens: a walker reaches the gap, falls back, then crosses once the bridge is in. */
function MissedBug({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const screen = "relative z-10 flex h-20 items-center justify-center rounded-xl border border-cyan/50 bg-[#0e1829] px-2 text-center font-bold text-white sm:h-24 sm:text-lg";
  const walk = ["0%", "44%", "44%", "30%", "30%", "100%"];
  return (
    <Reveal className={`${cardClass} mt-16 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12`}>
      <div>
        <h3 className="text-xl font-bold text-white md:text-2xl">{copy.bugTitle}</h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted">{copy.bugText}</p>
      </div>
      <SmallMotion>
        <div ref={ref} aria-hidden="true" className="grid grid-cols-[1fr_1.1fr_1fr] items-center">
          <span className={screen}>{copy.bugFrom}</span>
          <span className="relative mx-3 block h-1.5">
            <span className="absolute inset-y-0 start-0 w-2/5 rounded-full bg-cyan/60" />
            <span className="absolute inset-y-0 end-0 w-2/5 rounded-full bg-cyan/60" />
            <motion.span
              initial={{ scaleX: 0 }}
              animate={seen ? { scaleX: 1 } : undefined}
              transition={{ duration: 0.4, delay: 2.4, ease: EASE }}
              className="absolute inset-y-0 end-[38%] start-[38%] bg-cyan shadow-[0_0_18px_rgb(var(--accent-cyan-rgb)/0.9)] ltr:origin-left rtl:origin-right"
            />
            <motion.span
              initial={{ insetInlineStart: "0%", backgroundColor: "#ffffff" }}
              animate={seen ? { insetInlineStart: walk, backgroundColor: ["#ffffff", "#ffffff", "#fb7185", "#fb7185", "#ffffff", "#ffffff"] } : undefined}
              transition={{ duration: 4, times: [0, 0.25, 0.32, 0.42, 0.72, 1], delay: 0.4, ease: "easeInOut" }}
              className="absolute -top-2 h-5 w-5 rounded-full ltr:-translate-x-1/2 rtl:translate-x-1/2"
            />
          </span>
          <span className={screen}>{copy.bugTo}</span>
        </div>
      </SmallMotion>
    </Reveal>
  );
}
