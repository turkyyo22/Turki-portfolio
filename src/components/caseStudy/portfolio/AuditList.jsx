"use client";

import { motion } from "framer-motion";

import { AUDIT_AREAS } from "@/lib/caseStudies/portfolio";
import { Reveal, SmallMotion } from "../motionKit";

/** The audit that comes next: a list whose boxes are still empty, with a magnifier waiting over it. */
export default function AuditList({ copy }) {
  return (
    <Reveal className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B1322]/80">
      <p className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4 text-sm font-bold text-amber-200 sm:px-7">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border-2 border-amber-300" />
        {copy.status}
      </p>
      <ol>
        {AUDIT_AREAS.map((area) => (
          <li key={area} className="flex items-start gap-4 border-b border-white/10 px-5 py-5 last:border-0 sm:items-center sm:px-7">
            <span aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 rounded-md border-2 border-dashed border-white/35 sm:mt-0" />
            <div className="sm:grid sm:flex-1 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-6">
              <h3 className="text-lg font-bold text-white">{copy.areas[area].title}</h3>
              <p className="mt-1 leading-relaxed text-muted sm:mt-0">{copy.areas[area].text}</p>
            </div>
          </li>
        ))}
      </ol>
      <SmallMotion>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          fill="none"
          initial={{ top: "10%", opacity: 0 }}
          whileInView={{ top: ["10%", "72%", "16%"], opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 3.4, ease: "easeInOut", opacity: { duration: 0.4 } }}
          className="pointer-events-none absolute end-8 hidden h-20 w-20 drop-shadow-[0_0_18px_rgb(var(--accent-cyan-rgb)/0.6)] md:block"
        >
          <circle cx="27" cy="27" r="19" strokeWidth="4" className="fill-cyan/10 stroke-cyan" />
          <path d="M41 41 57 57" strokeWidth="7" strokeLinecap="round" className="stroke-cyan" />
          <path d="M16 24a12 12 0 0 1 9-8" strokeWidth="3" strokeLinecap="round" stroke="#ffffff" strokeOpacity="0.7" />
        </motion.svg>
      </SmallMotion>
    </Reveal>
  );
}
