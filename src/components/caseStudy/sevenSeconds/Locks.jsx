"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { LOG_ENTRIES, brokenEntry, fingerprint, writeLog } from "@/lib/caseStudies/sevenSeconds";
import { format } from "@/lib/i18n";
import { Reveal, SmallMotion, cardClass } from "../motionKit";

/** Two uses of fingerprints, both real enough to break: an approved prompt, and a chained log. */
export default function Locks({ copy }) {
  return (
    <SmallMotion>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Reveal className={cardClass}>
          <PromptLock copy={copy.prompt} />
        </Reveal>
        <Reveal delay={0.1} className={cardClass}>
          <ChainedLog copy={copy.log} />
        </Reveal>
      </div>
      <p className="mt-4 text-sm text-muted">{copy.note}</p>
    </SmallMotion>
  );
}

const smallButton = "rounded-lg border px-4 py-2 text-sm font-bold transition-all active:scale-95";

function PromptLock({ copy }) {
  const fieldId = useId();
  const [words, setWords] = useState(copy.sample);
  const [approved, setApproved] = useState(copy.sample);
  const open = fingerprint(words) === fingerprint(approved);

  return (
    <>
      <h3 className="text-xl font-bold text-white md:text-2xl">{copy.title}</h3>
      <p className="mt-3 text-pretty leading-relaxed text-muted">{copy.text}</p>
      <label htmlFor={fieldId} className="mt-6 block text-sm font-semibold text-white">
        {copy.field}
      </label>
      <textarea
        id={fieldId}
        rows={3}
        maxLength={200}
        value={words}
        onChange={(event) => setWords(event.target.value)}
        className={`mt-2 w-full resize-none rounded-xl border bg-black/30 p-4 leading-relaxed text-white outline-none transition-colors duration-300 focus:border-cyan ${open ? "border-white/20" : "border-rose-400/70"}`}
      />
      <div className="mt-5 flex items-center gap-5">
        <Padlock open={open} />
        <dl className="grid flex-1 gap-2">
          <Seal label={copy.now} value={fingerprint(words)} tone={open ? "text-cyan" : "text-rose-300"} />
          <Seal label={copy.approved} value={fingerprint(approved)} tone="text-white" />
        </dl>
      </div>
      <p aria-live="polite" className={`mt-5 font-bold ${open ? "text-cyan" : "text-rose-300"}`}>
        {open ? copy.open : copy.shut}
      </p>
      <div className={`mt-4 flex flex-wrap gap-2 transition-opacity duration-300 ${open ? "opacity-40" : ""}`}>
        <button type="button" disabled={open} onClick={() => setApproved(words)} className={`${smallButton} border-cyan bg-cyan/15 text-white enabled:hover:bg-cyan enabled:hover:text-[#050a15]`}>
          {copy.approve}
        </button>
        <button type="button" disabled={open} onClick={() => setWords(approved)} className={`${smallButton} border-white/20 text-white/85 enabled:hover:border-white/50`}>
          {copy.undo}
        </button>
      </div>
    </>
  );
}

/** A fingerprint. Characters that change roll in, so an edit is easy to see. */
function Seal({ label, value, tone }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-1.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd dir="ltr" aria-label={value} className={`flex overflow-hidden font-mono text-lg font-bold tabular-nums transition-colors duration-300 sm:text-xl ${tone}`}>
        {[...value].map((character, index) => (
          <motion.span key={`${index}-${character}`} aria-hidden="true" initial={{ y: "-100%" }} animate={{ y: 0 }} transition={{ duration: 0.25, delay: index * 0.02 }}>
            {character}
          </motion.span>
        ))}
      </dd>
    </div>
  );
}

function Padlock({ open }) {
  return (
    <motion.svg
      viewBox="0 0 48 60"
      fill="none"
      aria-hidden="true"
      animate={open ? { rotate: 0 } : { rotate: [0, -9, 8, -5, 0] }}
      transition={{ duration: 0.45 }}
      className={`h-20 w-16 shrink-0 overflow-visible transition-colors duration-300 ${open ? "text-cyan" : "text-rose-400"}`}
    >
      <motion.path
        d="M13 28V17a11 11 0 0 1 22 0v11"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        initial={false}
        animate={{ y: open ? -9 : 0, rotate: open ? 14 : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 16 }}
        style={{ transformOrigin: "35px 28px", transformBox: "view-box" }}
      />
      <rect x="5" y="26" width="38" height="30" rx="7" fill="currentColor" />
      <path d="M24 38v7" stroke="#0b1322" strokeWidth="5" strokeLinecap="round" />
    </motion.svg>
  );
}

function ChainedLog({ copy }) {
  const [written] = useState(() => writeLog(LOG_ENTRIES.map((id) => ({ id, text: copy.entries[id].text }))));
  const [log, setLog] = useState(written);
  const broken = brokenEntry(log);
  const whole = broken === -1;

  const forge = (id) => setLog(written.map((entry) => (entry.id === id ? { ...entry, text: copy.entries[id].forged } : entry)));
  const remove = (id) => setLog(written.filter((entry) => entry.id !== id));

  return (
    <>
      <h3 className="text-xl font-bold text-white md:text-2xl">{copy.title}</h3>
      <p className="mt-3 text-pretty leading-relaxed text-muted">{copy.text}</p>
      <ol className="mt-6">
        <AnimatePresence initial={false}>
          {log.map((entry, index) => {
            const loose = !whole && index >= broken;
            return (
              <motion.li key={entry.id} layout exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.35 }} className="relative pb-6 last:pb-0">
                {index < log.length - 1 && <ChainLink loose={!whole && index + 1 >= broken} />}
                <div className={`relative flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors duration-500 ${loose ? "border-rose-400/70 bg-[#2a1420]" : "border-cyan/40 bg-[#0e1829]"}`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white">{entry.text}</p>
                    <p dir="ltr" className={`font-mono text-xs rtl:text-right sm:text-sm ${loose ? "text-rose-300" : "text-cyan"}`}>
                      <span className="text-white/45">{entry.before} → </span>
                      {entry.seal}
                    </p>
                  </div>
                  <LogButton label={format(copy.changeLabel, { entry: entry.text })} onPress={() => forge(entry.id)} disabled={!whole}>
                    {copy.change}
                  </LogButton>
                  {/* Nothing comes after the newest entry to give its removal away. */}
                  {index < written.length - 1 && (
                    <LogButton label={format(copy.removeLabel, { entry: entry.text })} onPress={() => remove(entry.id)} disabled={!whole}>
                      {copy.remove}
                    </LogButton>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <div className="mt-5 flex min-h-[2.75rem] flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className={`font-bold ${whole ? "text-cyan" : "text-rose-300"}`}>
          {whole ? copy.whole : format(copy.broken, { entry: log[broken].text })}
        </p>
        {!whole && (
          <button type="button" onClick={() => setLog(written)} className={`${smallButton} border-white/20 text-white/85 hover:border-white/50`}>
            {copy.undo}
          </button>
        )}
      </div>
    </>
  );
}

function LogButton({ label, onPress, disabled, children }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onPress} className="rounded-md px-2 py-1.5 text-sm font-semibold text-white/75 underline decoration-white/25 underline-offset-4 transition-opacity hover:text-rose-300 disabled:opacity-25">
      {children}
    </button>
  );
}

/** The link between two entries. A broken one hangs apart. */
function ChainLink({ loose }) {
  const link = "block h-3.5 w-2.5 rounded-full border-2 transition-all duration-500";
  return (
    <span aria-hidden="true" className="absolute bottom-0 start-6 flex h-6 flex-col items-center">
      <span className={`${link} ${loose ? "-translate-x-1.5 -rotate-[24deg] border-rose-400" : "border-cyan"}`} />
      <span className={`${link} -mt-1 ${loose ? "translate-x-1.5 translate-y-0.5 rotate-[24deg] border-rose-400" : "border-cyan"}`} />
    </span>
  );
}
