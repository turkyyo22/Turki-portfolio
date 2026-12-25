"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { CONFESSIONS } from "@/lib/caseStudies/taCore";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "../motionKit";
import { TaSeat, TaSpeech } from "./TaStage";

const SWING = { duration: 4.6, repeat: Infinity, ease: "easeInOut" };

/** An interrogation room. One press, one confession; the lamp can be switched off. */
export default function Confession({ copy, isRtl }) {
  const [told, setTold] = useState(0);
  const [lamp, setLamp] = useState(true);
  const [toggled, setToggled] = useState(false); // was the lamp the last thing touched?
  const record = useRef(null);
  const over = told === CONFESSIONS.length;
  const last = CONFESSIONS[told - 1];

  const confess = () => {
    setTold(told + 1);
    setToggled(false);
    setLamp(true);
  };
  const flip = () => {
    setLamp(!lamp);
    setToggled(true);
  };

  const line = !lamp ? copy.dark : last && !toggled ? copy.items[last.id].line : over ? copy.relief : last ? copy.items[last.id].line : copy.line;
  const base = !lamp
    ? { mood: "annoyed", hands: "cheer", act: "bob" }
    : over && toggled
      ? { mood: "happy", hands: "open", act: "nod" }
      : { mood: last?.mood ?? "nervous", hands: last ? "open" : "fidget", act: last ? (told % 2 ? "nod" : "shake") : null };

  return (
    <SmallMotion>
      <div className="grid items-start gap-6 lg:grid-cols-[1.12fr_1fr] lg:gap-8">
        <div className="relative overflow-hidden rounded-3xl lg:sticky lg:top-24 border border-white/10 bg-[#0a0f1b]">
          {/* The wall, the lamp and its light. */}
          <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:linear-gradient(#151d2f_2px,transparent_2px),linear-gradient(90deg,#151d2f_2px,transparent_2px)] [background-size:100%_34px,68px_100%]" />
          <motion.div aria-hidden="true" animate={{ rotate: [-7, 7, -7] }} transition={SWING} style={{ transformOrigin: "50% 0%" }} className="absolute inset-x-0 top-0 h-full">
            <span className="absolute left-1/2 top-0 h-14 w-0.5 -translate-x-1/2 bg-[#39435a]" />
            <span className="absolute left-1/2 top-14 h-8 w-24 -translate-x-1/2 rounded-t-full bg-gradient-to-b from-[#3d475f] to-[#262e42]" />
            <span className={`absolute left-1/2 top-[5.3rem] h-4 w-9 -translate-x-1/2 rounded-b-full transition-all duration-150 ${lamp ? "bg-[#ffe9a8] shadow-[0_0_36px_14px_rgb(255_220_130/0.55)]" : "bg-[#2a3040]"}`} />
            <span className={`absolute left-1/2 top-[5.7rem] h-[34rem] w-[34rem] -translate-x-1/2 bg-gradient-to-b from-[#ffe39a]/35 via-[#ffe39a]/10 to-transparent transition-opacity duration-150 [clip-path:polygon(47%_0,53%_0,88%_100%,12%_100%)] ${lamp ? "" : "opacity-0"}`} />
          </motion.div>
          <motion.div aria-hidden="true" initial={false} animate={{ opacity: lamp ? 0 : 1 }} transition={{ duration: 0.15 }} className="absolute inset-0 bg-[#010206]/90" />

          <div className="relative flex min-h-[31rem] flex-col items-center px-4 pt-24 sm:min-h-[34rem]">
            <div style={{ filter: lamp ? "none" : "brightness(0.72) contrast(2.3)" }} className="w-60 transition-[filter] duration-150 sm:w-72">
              <TaSeat id="confess" base={base} side={isRtl ? -1 : 1} look={() => (told ? record.current?.lastElementChild : null)} className="w-full" />
            </div>
            {/* The table, in front of him. */}
            <div className={`relative z-20 -mx-4 -mt-10 flex w-[calc(100%+2rem)] flex-1 flex-col items-center border-t-4 px-5 pb-5 pt-4 transition-colors duration-150 ${lamp ? "border-[#5b4632] bg-gradient-to-b from-[#3a2d20] to-[#1d1710]" : "border-[#14100c] bg-[#070503]"}`}>
              <div className="w-full max-w-md rounded-xl border border-cyan/35 bg-[#0B1322] px-4 py-3">
                <TaSpeech id="confess" line={line} className="flex min-h-[3.2rem] items-center justify-center text-balance text-center text-[15px] font-semibold leading-relaxed text-white" />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <motion.button type="button" onClick={confess} disabled={over} whileTap={{ scale: 0.92 }} className="min-w-[9.5rem] rounded-lg bg-gradient-to-b from-rose-400 to-rose-600 px-6 py-3 text-sm font-bold text-white shadow-[0_5px_0_#7f1d33] transition-[filter,opacity] hover:brightness-110 disabled:opacity-50">
                  {over ? copy.over : told ? copy.more : copy.press}
                </motion.button>
                <button type="button" onClick={flip} className="rounded-lg border border-white/25 bg-black/40 px-4 py-3 text-sm font-semibold text-white/90 transition-colors hover:border-tape hover:text-tape">
                  {lamp ? copy.lampOff : copy.lampOn}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="relative rounded-xl bg-[#1a2130] p-5 lg:min-h-[34rem] shadow-[0_24px_50px_rgb(0_0_0/0.45)] [background-image:repeating-linear-gradient(transparent_0_35px,rgb(255_255_255/0.045)_35px_36px)] sm:p-7">
          <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 bg-tape/80 shadow" />
          <div className="flex items-baseline justify-between gap-4 border-b-2 border-white/15 pb-3 pt-2">
            <p className="text-xl font-bold text-white">{copy.record}</p>
            <p className="text-sm tabular-nums text-white/60">{format(copy.count, { count: told, total: CONFESSIONS.length })}</p>
          </div>
          {told === 0 && <p className="py-10 text-center text-white/55">{copy.recordEmpty}</p>}
          <ol ref={record} aria-live="polite" className="divide-y divide-white/10">
            <AnimatePresence initial={false}>
              {CONFESSIONS.slice(0, told).map(({ id }, index) => (
                <motion.li key={id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                  <div className="flex gap-4 py-3.5">
                    <motion.span aria-hidden="true" initial={{ scale: 2.6, rotate: 20, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ delay: 0.25, type: "spring", stiffness: 340, damping: 16 }} className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-rose-400 text-sm font-bold text-rose-300">
                      {index + 1}
                    </motion.span>
                    <div>
                      <p className="font-bold text-white">{copy.items[id].title}</p>
                      <p className="mt-1 text-pretty text-sm leading-relaxed text-white/75">{copy.items[id].text}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </SmallMotion>
  );
}
