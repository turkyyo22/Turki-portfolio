"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { ATTEMPTS, invoice, readCheckoutAddress } from "@/lib/caseStudies/carRental";
import { format } from "@/lib/i18n";
import { Reveal, SmallMotion, cardClass } from "../motionKit";

const GOOD = "good";
const STOPPED = "stopped";
const IGNORED = "ignored";

/** What the checkout page would do with this address, one line per check. */
function checksFor(result, copy, names) {
  const { status, carId, car, days, askedDays, daysChanged, ignored } = result;
  if (status === "missing") return [{ kind: STOPPED, text: copy.carMissing }];

  const checks = [];
  if (daysChanged) {
    // "7abc" is read as 7; anything outside 1 to 30, or not a number, becomes 1.
    const read = parseInt(askedDays, 10) === days;
    checks.push(read ? { kind: GOOD, text: format(copy.daysRead, { days }) } : { kind: STOPPED, text: format(copy.daysReset, { days }) });
  } else {
    checks.push({ kind: GOOD, text: format(copy.daysOk, { days }) });
  }
  if (ignored.length > 0) checks.push({ kind: IGNORED, text: format(copy.ignored, { names: `\u2066${ignored.join(", ")}\u2069` }) });
  if (status === "unknown") return [{ kind: STOPPED, text: format(copy.carUnknown, { car: `\u2066${carId}\u2069` }) }, ...checks];
  return [{ kind: GOOD, text: format(copy.carOk, { car: names[car.id] }) }, ...checks, { kind: GOOD, text: copy.price }];
}

const MARKS = {
  [GOOD]: { symbol: "✓", className: "bg-emerald-400/15 text-emerald-300" },
  [STOPPED]: { symbol: "✕", className: "bg-rose-400/15 text-rose-300" },
  [IGNORED]: { symbol: "–", className: "bg-white/10 text-white/80" },
};

/** An address bar to tamper with, running the checkout page's own checks. */
export default function TrickCheckout({ copy, names, currency }) {
  const [query, setQuery] = useState(ATTEMPTS[0].query);
  const result = readCheckoutAddress(query);
  const checks = checksFor(result, copy.checks, names);
  const total = result.status === "ok" ? invoice(result.car.price, result.days).total : null;

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Reveal className={cardClass}>
        <h3 className="text-xl font-bold text-white">{copy.trickTitle}</h3>
        <p className="mt-2 leading-relaxed text-muted">{copy.trickLead}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {ATTEMPTS.map((attempt) => (
            <button
              key={attempt.id}
              type="button"
              aria-pressed={query === attempt.query}
              onClick={() => setQuery(attempt.query)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${query === attempt.query ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
            >
              {copy.attempts[attempt.id]}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="sr-only">{copy.trickLabel}</span>
          <span dir="ltr" className="flex items-center rounded-xl border border-white/20 bg-black/50 px-3 font-mono text-xs transition-colors focus-within:border-cyan sm:text-sm">
            <span className="hidden shrink-0 text-white/50 sm:inline">confirmation-rent.html</span>
            <span className="text-white/50">?</span>
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={90}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              className="min-w-0 flex-1 bg-transparent py-3.5 text-white outline-none"
            />
          </span>
        </label>

        <SmallMotion>
          <ul aria-live="polite" className="mt-5 min-h-[11.5rem] space-y-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {checks.map((check, index) => (
                <motion.li
                  key={check.text}
                  layout="position"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.35, delay: index * 0.09 }}
                  className="flex items-start gap-3 text-sm leading-relaxed text-white/85 sm:text-base"
                >
                  <span aria-hidden="true" className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${MARKS[check.kind].className}`}>
                    {MARKS[check.kind].symbol}
                  </span>
                  {check.text}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <p className={`flex items-baseline justify-between gap-4 border-t border-white/10 pt-4 transition-opacity ${total === null ? "opacity-40" : ""}`}>
            <span className="text-sm text-muted">{copy.trickTotal}</span>
            <motion.span key={total} initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 15 }} className="inline-flex items-baseline gap-1.5 text-2xl font-bold text-white">
              <bdi dir="ltr" className="tabular-nums">
                {total === null ? "—" : total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </bdi>
              {total !== null && <span className="text-sm text-white/70">{currency}</span>}
            </motion.span>
          </p>
        </SmallMotion>
        <p className="mt-3 text-xs leading-relaxed text-white/60">{copy.trickNote}</p>
      </Reveal>

      <Reveal delay={0.1} className="rounded-2xl border border-amber-300/40 lg:self-start bg-amber-300/[0.06] p-5 sm:p-7">
        <h3 className="text-lg font-bold text-white">{copy.limitTitle}</h3>
        <p className="mt-3 leading-relaxed text-white/80">{copy.limit}</p>
      </Reveal>
    </div>
  );
}
