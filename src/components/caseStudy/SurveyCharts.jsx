"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import { BARRIERS, COMFORT, RESPONDENTS, WANTED } from "@/lib/caseStudies/munset";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion, cardClass } from "./motionKit";

const percentOf = (count) => Math.round((count / RESPONDENTS) * 100);

export default function SurveyCharts({ copy, isRtl }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Reveal className={cardClass}>
        <BarChart title={copy.barriersTitle} note={copy.barriersNote} items={BARRIERS} labels={copy.barriers} tooltip={copy.tooltip} />
      </Reveal>
      <Reveal className={cardClass} delay={0.1}>
        <BarChart title={copy.wantedTitle} note={copy.wantedNote} items={WANTED} labels={copy.wanted} tooltip={copy.tooltip} />
      </Reveal>
      <Reveal className={`${cardClass} lg:col-span-2`}>
        <ComfortChart copy={copy} isRtl={isRtl} />
      </Reveal>
    </div>
  );
}

/** Horizontal bars on one scale: the full width is all 53 people. */
function BarChart({ title, note, items, labels, tooltip }) {
  return (
    <figure>
      <figcaption>
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{note}</p>
      </figcaption>
      <SmallMotion>
        <ul className="mt-6 space-y-4">
          {items.map(({ id, count }, index) => (
            <li key={id} className="group">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-white/85">{labels[id]}</span>
                <span className="text-xs text-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {format(tooltip, { count, percent: percentOf(count) })}
                </span>
              </div>
              <div className="mt-1.5 flex h-5 items-center border-s border-white/20">
                <motion.span
                  className="block h-3.5 rounded-e bg-[var(--chart-main)] transition-[filter] duration-200 group-hover:brightness-125 ltr:origin-left rtl:origin-right"
                  style={{ width: `${(count / RESPONDENTS) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 1, delay: index * 0.09, ease: EASE }}
                />
                <motion.span
                  aria-hidden="true"
                  className="ms-2 text-sm font-bold tabular-nums text-white"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.7 + index * 0.09 }}
                >
                  {count}
                </motion.span>
              </div>
            </li>
          ))}
        </ul>
      </SmallMotion>
    </figure>
  );
}

// Colour runs from the accent (agree) through grey to its opposite (disagree).
const SCALE = [
  { fill: "var(--chart-main)", ink: "#050a15" },
  { fill: "color-mix(in srgb, var(--chart-main) 50%, #0b1322)", ink: "#fff" },
  { fill: "#475569", ink: "#fff" },
  { fill: "color-mix(in srgb, var(--chart-contrast) 50%, #0b1322)", ink: "#fff" },
  { fill: "var(--chart-contrast)", ink: "#050a15" },
];

// Both rows share one scale, in people: 42 on the agreeing side of the middle, 18 on the other.
const AGREE_SPAN = 42;
const SPAN = 60;
const CENTER = (AGREE_SPAN / SPAN) * 100;

/** Two rows centred on "neutral", so the lean toward agree or disagree shows at a glance. */
function ComfortChart({ copy, isRtl }) {
  const [active, setActive] = useState(null);
  const far = `${100 - CENTER}%`;
  const near = `${CENTER}%`;
  // Opens from the middle outwards. The negative insets leave room for hover effects.
  const closed = isRtl ? `inset(-20px ${near} -20px ${far})` : `inset(-20px ${far} -20px ${near})`;

  return (
    <figure>
      <figcaption>
        <h3 className="text-xl font-bold text-white">{copy.comfortTitle}</h3>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
          {copy.comfortScale.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: SCALE[index].fill }} />
              {label}
            </li>
          ))}
        </ul>
      </figcaption>

      <SmallMotion>
        <div className="mt-7 space-y-6">
          {COMFORT.map(({ id, counts }, row) => {
            const agree = counts[0] + counts[1];
            const start = CENTER - ((agree + counts[2] / 2) / SPAN) * 100;
            const picked = active?.id === id ? active.index : null;
            return (
              // The row triggers the reveal: a fully clipped bar never counts as "in view" itself.
              <motion.div key={id} initial="closed" whileInView="open" viewport={{ once: true, amount: 0.8 }}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h4 className="text-sm font-semibold text-white">{copy.comfortRows[id]}</h4>
                  <p className="text-sm text-muted">
                    {picked === null ? (
                      <>
                        <span className="text-lg font-bold text-white">{agree}</span> {copy.comfortAgree}
                      </>
                    ) : (
                      `${copy.comfortScale[picked]}: ${format(copy.tooltip, { count: counts[picked], percent: percentOf(counts[picked]) })}`
                    )}
                  </p>
                </div>
                <div className="relative mt-2 h-7 [container-type:inline-size]">
                  <motion.div
                    className="absolute inset-0 flex gap-0.5"
                    style={{ paddingInlineStart: `${start}%` }}
                    variants={{ closed: { clipPath: closed }, open: { clipPath: "inset(-20px 0% -20px 0%)" } }}
                    transition={{ duration: 1.2, delay: row * 0.15, ease: EASE }}
                    onPointerLeave={() => setActive(null)}
                  >
                    {counts.map((count, index) => (
                      <button
                        key={copy.comfortScale[index]}
                        type="button"
                        onPointerEnter={() => setActive({ id, index })}
                        onFocus={() => setActive({ id, index })}
                        onBlur={() => setActive(null)}
                        aria-label={`${copy.comfortScale[index]}: ${format(copy.tooltip, { count, percent: percentOf(count) })}`}
                        className={`shrink-0 cursor-default rounded text-start text-xs font-bold transition-[filter,opacity] duration-200 ${picked === null || picked === index ? "" : "opacity-50"}`}
                        // Widths are shares of the row, whose padding already took up the start.
                        style={{ width: `calc(${(count / SPAN) * 100}cqw - 2px)`, background: SCALE[index].fill, color: SCALE[index].ink }}
                      >
                        {count >= 5 && <span className="px-1.5">{count}</span>}
                      </button>
                    ))}
                  </motion.div>
                  <span aria-hidden="true" className="pointer-events-none absolute -inset-y-1.5 w-px bg-white/40" style={{ insetInlineStart: `${CENTER}%` }} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </SmallMotion>
      <p className="mt-6 border-t border-white/10 pt-4 text-sm leading-relaxed text-white/75">{copy.comfortNote}</p>
    </figure>
  );
}
