"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import CoreBot from "@/components/assistant/CoreBot";
import { BASE_LAYERS } from "@/lib/caseStudies/portfolio";
import { EASE, Reveal, SmallMotion } from "../motionKit";

// The space between two plates, and how much more of it opens above the picked one.
const GAP = 40;
const OPENING = 104;

/** The five parts of the first version as a stack of plates. Picking one lifts it and tells what became of it. */
export default function BaseLayers({ copy }) {
  const [picked, setPicked] = useState(BASE_LAYERS[0]);
  const pickedIndex = BASE_LAYERS.indexOf(picked);

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
      <SmallMotion>
        <motion.div aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.35 }} dir="ltr" className="relative h-[21rem] sm:h-[29rem]">
          <div className="absolute left-1/2 top-[68%] [transform-style:preserve-3d] max-sm:scale-[0.8]" style={{ transform: "rotateX(57deg) rotateZ(-42deg)" }}>
            {BASE_LAYERS.map((id, index) => {
              const level = BASE_LAYERS.length - 1 - index;
              return <Plate key={id} id={id} level={level} active={picked === id} raised={index < pickedIndex} onPick={() => setPicked(id)} />;
            })}
          </div>
        </motion.div>
      </SmallMotion>

      <Reveal>
        <ul>
          {BASE_LAYERS.map((id) => {
            const layer = copy.layers[id];
            const open = picked === id;
            return (
              <li key={id} className="border-b border-white/10 last:border-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setPicked(id)}
                    className={`flex w-full items-center gap-3 py-4 text-start text-lg font-bold transition-colors md:text-xl ${open ? "text-cyan" : "text-white/80 hover:text-cyan"}`}
                  >
                    <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${open ? "scale-150 bg-cyan shadow-[0_0_12px_rgb(var(--accent-cyan-rgb)/0.9)]" : "bg-white/30"}`} />
                    {layer.title}
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                      <dl className="grid gap-3 pb-6 ps-5 sm:grid-cols-[5.5rem_1fr] sm:gap-x-4">
                        <dt className="text-sm font-semibold text-muted sm:pt-0.5">{copy.june}</dt>
                        <dd className="-mt-2 leading-relaxed text-white/85 sm:mt-0">{layer.june}</dd>
                        <dt className="text-sm font-semibold text-cyan sm:pt-0.5">{copy.today}</dt>
                        <dd className="-mt-2 leading-relaxed text-white sm:mt-0">{layer.today}</dd>
                      </dl>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </div>
  );
}

function Plate({ id, level, active, raised, onPick }) {
  const height = level * GAP;
  // The picked plate slides out toward the visitor, under the ones that rise.
  const move = active ? "translate3d(-44px, 44px, 0)" : `translate3d(0, 0, ${raised ? OPENING : 0}px)`;
  return (
    <motion.div
      variants={{
        hidden: { z: height + 260, opacity: 0 },
        shown: { z: height, opacity: 1, transition: { type: "spring", stiffness: 90, damping: 15, delay: level * 0.16 } },
      }}
      onClick={onPick}
      className="absolute -left-32 -top-32 h-64 w-64 cursor-pointer [transform-style:preserve-3d]"
    >
      {/* The slide is on a layer of its own, so it does not restart the drop. */}
      <div
        style={{ transform: move }}
        className={`h-full w-full rounded-3xl border-2 p-5 transition-all duration-500 ease-out ${
          active
            ? "border-cyan bg-[color-mix(in_srgb,var(--accent-cyan)_24%,#0b1322)] shadow-[0_0_50px_rgb(var(--accent-cyan-rgb)/0.45)]"
            : "border-white/20 bg-[#0e1829]/90"
        }`}
      >
        <PlateArt id={id} active={active} />
      </div>
    </motion.div>
  );
}

const DOTS = [
  [18, 30],
  [62, 14],
  [110, 38],
  [40, 78],
  [92, 92],
  [150, 74],
  [172, 22],
  [22, 132],
  [74, 150],
  [128, 136],
  [176, 128],
  [104, 184],
  [44, 188],
  [164, 180],
];
const LINKS = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [2, 4],
  [2, 5],
  [5, 6],
  [4, 9],
  [5, 10],
  [3, 7],
  [7, 8],
  [8, 9],
  [9, 10],
  [8, 12],
  [9, 11],
  [10, 13],
  [11, 13],
];

function PlateArt({ id, active }) {
  const line = active ? "bg-cyan" : "bg-white/35";
  const faint = active ? "bg-cyan/40" : "bg-white/15";

  if (id === "languages") {
    return (
      <div className={`flex h-full items-center justify-around text-[5.5rem] font-bold leading-none ${active ? "text-cyan" : "text-white/70"}`}>
        <span>A</span>
        <span className="-mt-8">ع</span>
      </div>
    );
  }
  if (id === "content") {
    return (
      <div className="flex h-full flex-col justify-between">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className={`flex h-11 items-center gap-3 rounded-xl border px-3 ${active ? "border-cyan/60" : "border-white/20"}`}>
            <span className={`h-4 w-4 rounded-full ${line}`} />
            <span className={`h-2.5 rounded-full ${faint}`} style={{ width: `${72 - row * 12}%` }} />
          </div>
        ))}
      </div>
    );
  }
  if (id === "dashboard") {
    return (
      <div className="grid h-full grid-cols-3 grid-rows-4 gap-3">
        <span className={`row-span-4 rounded-xl ${faint}`} />
        <span className={`col-span-2 rounded-xl ${line}`} />
        <span className={`rounded-xl ${faint}`} />
        <span className={`rounded-xl ${faint}`} />
        <span className={`col-span-2 row-span-2 rounded-xl ${faint}`} />
      </div>
    );
  }
  if (id === "assistant") {
    return (
      <div className="flex h-full flex-col justify-between">
        <span className={`h-11 w-3/5 self-end rounded-2xl rounded-br-sm ${line}`} />
        <div className="flex items-end gap-3">
          <CoreBot size={62} animated={false} />
          <span className={`flex h-24 flex-1 flex-col justify-center gap-3 rounded-2xl rounded-bl-sm px-4 ${faint}`}>
            <span className={`h-2.5 w-full rounded-full ${line}`} />
            <span className={`h-2.5 w-3/5 rounded-full ${line}`} />
          </span>
        </div>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 200 210" className={`h-full w-full ${active ? "text-cyan" : "text-white/70"}`}>
      {LINKS.map(([from, to]) => (
        <line key={`${from}-${to}`} x1={DOTS[from][0]} y1={DOTS[from][1]} x2={DOTS[to][0]} y2={DOTS[to][1]} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
      ))}
      {DOTS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="currentColor" />
      ))}
    </svg>
  );
}
