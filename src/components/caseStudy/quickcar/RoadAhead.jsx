"use client";

import { motion } from "framer-motion";

import { NEXT_STEPS, NOT_BUILT } from "@/lib/caseStudies/carRental";
import { Reveal, SmallMotion, cardClass } from "../motionKit";

/** The next steps as road signs, in the order they should be passed. */
export default function RoadAhead({ copy }) {
  return (
    <>
      <SmallMotion>
        <ol className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {NEXT_STEPS.map((id, index) => (
            <motion.li
              key={id}
              initial={{ opacity: 0, rotateX: -75 }}
              whileInView={{ opacity: 1, rotateX: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", stiffness: 120, damping: 12, delay: (index % 3) * 0.12 }}
              className="flex flex-col [transform-origin:50%_0] [transform-perspective:900px]"
            >
              <div className="flex flex-1 items-start gap-4 rounded-xl border-2 border-white/80 bg-[color-mix(in_srgb,var(--accent-blue)_38%,#0b1322)] p-4 sm:p-5">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-white/80 text-lg font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold leading-snug text-white">{copy.steps[id].title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/85">{copy.steps[id].text}</p>
                </div>
              </div>
              {/* The sign's two posts. */}
              <span aria-hidden="true" className="mx-10 flex h-7 justify-between">
                <span className="w-1.5 bg-gradient-to-b from-white/50 to-white/5" />
                <span className="w-1.5 bg-gradient-to-b from-white/50 to-white/5" />
              </span>
            </motion.li>
          ))}
        </ol>
      </SmallMotion>
      <Reveal className={`${cardClass} mt-12 grid gap-5 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-10`}>
        <h3 className="text-lg font-bold text-white">{copy.notBuiltTitle}</h3>
        <div>
          <ul className="flex flex-wrap gap-2">
            {NOT_BUILT.map((id) => (
              <li key={id} className="rounded-md border border-dashed border-white/30 px-3 py-1.5 text-sm text-white/80">
                {copy.notBuilt[id]}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted">{copy.honest}</p>
        </div>
      </Reveal>
    </>
  );
}
