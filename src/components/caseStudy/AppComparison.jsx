"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import { APPS, CRITERIA, criteriaMet } from "@/lib/caseStudies/munset";
import { CountUp, Reveal, SmallMotion } from "./motionKit";

const OWN = "munset";

/** The team's comparison: 13 criteria by 8 apps. Pointing at a column follows one app. */
export default function AppComparison({ copy, name }) {
  const [picked, setPicked] = useState(null);
  const tone = (id) => (picked && picked !== id ? "opacity-30" : "opacity-100");
  const nameOf = (app) => (app.id === OWN ? name : app.name);

  return (
    <Reveal amount={0.05}>
      <div className="rounded-2xl border border-white/10 bg-[#0B1322]/80 px-2 pb-4 pt-6 backdrop-blur-md sm:p-7">
        <SmallMotion>
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm" onPointerLeave={() => setPicked(null)}>
            <colgroup>
              <col className="w-[32%] sm:w-[28%]" />
              {APPS.map((app) => (
                <col key={app.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="px-2 pb-3 text-start align-bottom text-xs font-semibold text-muted">
                  {copy.criterion}
                </th>
                {APPS.map((app) => (
                  <th
                    key={app.id}
                    scope="col"
                    onPointerEnter={() => setPicked(app.id)}
                    className={`h-32 pb-3 align-bottom transition-opacity duration-200 md:h-auto ${tone(app.id)} ${app.id === OWN ? "rounded-t-xl bg-cyan/10" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => setPicked((current) => (current === app.id ? null : app.id))}
                      onFocus={() => setPicked(app.id)}
                      onBlur={() => setPicked(null)}
                      className={`mx-auto block rotate-180 whitespace-nowrap text-xs font-bold leading-none [writing-mode:vertical-rl] md:rotate-0 md:whitespace-normal md:text-sm md:leading-tight md:[writing-mode:horizontal-tb] ${app.id === OWN ? "text-cyan" : "text-white/85"}`}
                    >
                      {nameOf(app)}
                      {app.id === OWN && <span className="font-normal text-white/70 md:block md:text-[11px]"> ({copy.planned})</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CRITERIA.map((criterion, row) => (
                <tr key={criterion}>
                  <th scope="row" className="border-t border-white/[0.07] px-2 py-2 text-start text-[13px] font-medium leading-snug text-white/85 sm:text-sm">
                    {copy.criteria[criterion]}
                  </th>
                  {APPS.map((app, column) => {
                    const has = app.has[row] === "1";
                    return (
                      <td
                        key={app.id}
                        onPointerEnter={() => setPicked(app.id)}
                        className={`border-t border-white/[0.07] py-2 text-center transition-opacity duration-200 ${tone(app.id)} ${app.id === OWN ? "bg-cyan/10" : ""}`}
                      >
                        <span className="sr-only">{has ? copy.yes : copy.no}</span>
                        <Cell has={has} own={app.id === OWN} delay={(row + column) * 0.035} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="border-t border-white/20 px-2 pt-3 text-start text-sm font-bold text-white">
                  {copy.total}
                </th>
                {APPS.map((app) => (
                  <td
                    key={app.id}
                    className={`border-t border-white/20 pb-2 pt-3 text-center text-base font-bold transition-opacity duration-200 sm:text-lg ${tone(app.id)} ${app.id === OWN ? "rounded-b-xl bg-cyan/10 text-cyan" : "text-white"}`}
                  >
                    <CountUp value={criteriaMet(app)} />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </SmallMotion>
        <p className="mt-5 px-2 text-sm leading-relaxed text-muted">{copy.note}</p>
      </div>
    </Reveal>
  );
}

function Cell({ has, own, delay }) {
  if (!has) return <span aria-hidden="true" className="mx-auto block h-0.5 w-2 rounded bg-white/20" />;
  return (
    <motion.svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`mx-auto block h-5 w-5 ${own ? "text-cyan" : "text-white/75"}`}
      initial={{ scale: 0, rotate: -40 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 300, damping: 18, delay }}
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity="0.18" />
      <path d="M6 10.4l2.7 2.7L14.2 7.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}
