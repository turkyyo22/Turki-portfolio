"use client";

import { motion } from "framer-motion";

import { LINES_BY_MAKER, MAKERS, commitsBy, shareSquares } from "@/lib/caseStudies/portfolio";
import { format } from "@/lib/i18n";
import { Reveal, SmallMotion } from "../motionKit";
import { MAKER_FILL } from "./makers";

const SQUARES = shareSquares();
const CELLS = MAKERS.flatMap((maker) => Array(SQUARES[maker]).fill(maker));

/** Today's code as 100 squares, one for each 1% of its lines, then who did which part of the work. */
export default function WhoWrote({ copy }) {
  return (
    <>
      <div className="grid items-center gap-8 md:grid-cols-[1.5fr_1fr] md:gap-12">
        <SmallMotion>
          <motion.div
            role="img"
            aria-label={format(copy.chartAlt, SQUARES)}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.4 }}
            transition={{ staggerChildren: 0.012 }}
            className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(20,minmax(0,1fr))] sm:gap-2"
          >
            {CELLS.map((maker, index) => (
              <motion.span
                key={index}
                variants={{ hidden: { opacity: 0, scale: 0.2 }, shown: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 18 } } }}
                className={`aspect-square rounded-[4px] ${MAKER_FILL[maker]} ${maker === "self" ? "shadow-[0_0_14px_rgb(var(--accent-cyan-rgb)/0.7)]" : ""}`}
              />
            ))}
          </motion.div>
        </SmallMotion>
        <Reveal>
          <ul className="space-y-5">
            {MAKERS.map((maker) => (
              <li key={maker} className="flex items-start gap-3">
                <span aria-hidden="true" className={`mt-1.5 h-4 w-4 shrink-0 rounded-[4px] ${MAKER_FILL[maker]}`} />
                <span>
                  <span className="block font-bold text-white">
                    {copy.makers[maker]} <bdi dir="ltr">{SQUARES[maker]}%</bdi>
                  </span>
                  <span className="text-sm text-muted">
                    {format(copy.lines, { count: LINES_BY_MAKER[maker].toLocaleString("en-US") })} · <bdi>{format(copy.commits, { count: commitsBy(maker) })}</bdi>
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-muted">{copy.codexNote}</p>
        </Reveal>
      </div>

      <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-14">
        <WorkList title={copy.mineTitle} items={copy.mine} mark="bg-cyan" border="border-cyan/60" />
        <WorkList title={copy.toolsTitle} items={copy.tools} mark="bg-[#64748B]" border="border-[#64748B]" />
      </div>
    </>
  );
}

function WorkList({ title, items, mark, border }) {
  return (
    <Reveal className={`border-t-2 pt-5 ${border}`}>
      <h3 className="text-xl font-bold text-white md:text-2xl">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 leading-relaxed text-white/85 md:text-lg md:leading-relaxed">
            <span aria-hidden="true" className={`mt-[0.6em] h-2 w-2 shrink-0 rounded-full ${mark}`} />
            {item}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
