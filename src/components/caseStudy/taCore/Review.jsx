"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

import { RATINGS } from "@/lib/caseStudies/taCore";
import { format } from "@/lib/i18n";
import { SmallMotion } from "../motionKit";
import { TaScene } from "./TaStage";
import { useMiddle } from "./useMiddle";

const HANDS = { proud: "open", smug: "think", shy: "hide", love: "cheer", annoyed: "stop" };
const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z";

/** T.A puts his glasses on and reviews Turki. Each row gets its stars, and his remark, as it is read. */
export default function Review({ copy, isRtl }) {
  const list = useRef(null);
  const end = useRef(null);
  const middle = useMiddle(list);
  const [pointed, setPointed] = useState(null);
  const signed = useInView(end, { once: true, amount: 0.7 });
  const atEnd = useInView(end, { margin: "-50% 0px -25% 0px" });

  const id = pointed ?? (atEnd ? null : middle);
  const row = RATINGS.find((entry) => entry.id === id);
  const line = row ? copy.rows[id].line : atEnd ? copy.doneLine : copy.line;
  const base = {
    glasses: true,
    ...(row ? { mood: row.mood, hands: HANDS[row.mood], act: row.stars === 1 ? "shake" : "nod" } : atEnd ? { mood: "proud", hands: "cheer", act: "spin" } : { mood: "smug", hands: "point", act: "nod" }),
  };

  return (
    <TaScene id="review" line={line} base={base} isRtl={isRtl} look={() => (id ? list.current?.querySelector(`[data-middle="${id}"]`) : end.current)}>
      <SmallMotion>
        <div className="relative rounded-2xl border border-white/10 bg-[#171e2c] shadow-[0_30px_70px_rgb(0_0_0/0.45)]">
          <span aria-hidden="true" className="absolute -top-4 left-1/2 h-8 w-32 -translate-x-1/2 rounded-md border border-white/20 bg-gradient-to-b from-[#59657f] to-[#343d52] shadow-lg" />
          <div className="border-b-2 border-dashed border-white/15 px-5 pb-5 pt-9 sm:px-8">
            <p className="text-2xl font-bold text-white">{copy.form}</p>
            <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
              {[copy.employee, copy.job, copy.manager].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-white/55">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul ref={list}>
            {RATINGS.map(({ id: name, stars }) => (
              <li
                key={name}
                data-middle={name}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(name)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setPointed(null)}
                className={`grid gap-x-6 gap-y-3 border-b border-white/10 px-5 py-5 transition-colors duration-300 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-8 ${id === name ? "bg-cyan/[0.09]" : ""}`}
              >
                <div>
                  <p className="text-lg font-bold text-white">{copy.rows[name].title}</p>
                  <p className="mt-1 text-pretty text-sm leading-relaxed text-white/75">{copy.rows[name].text}</p>
                </div>
                <Stars count={stars} label={format(copy.stars, { count: stars })} />
              </li>
            ))}
          </ul>

          <div ref={end} className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 px-5 py-8 sm:px-8">
            <div>
              <p className="text-sm text-white/55">{copy.verdict}</p>
              <motion.p
                initial={{ opacity: 0, scale: 3, rotate: 6 }}
                animate={signed ? { opacity: 1, scale: 1, rotate: -5 } : {}}
                transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.3 }}
                className="mt-2 w-fit rounded-lg border-4 border-emerald-400 px-5 py-2 text-xl font-bold text-emerald-300 sm:text-2xl"
              >
                {copy.stamp}
              </motion.p>
              <p className="mt-5 text-sm font-medium text-white/85">{copy.note}</p>
            </div>
            <div>
              <p className="text-sm text-white/55">{copy.signed}</p>
              <Signature on={signed} />
            </div>
          </div>
        </div>
      </SmallMotion>
    </TaScene>
  );
}

function Stars({ count, label }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 1, margin: "0px 0px -18% 0px" });
  return (
    <div ref={ref} role="img" aria-label={label} className="flex items-center gap-1 sm:self-center">
      {[1, 2, 3, 4, 5].map((place) => (
        <svg key={place} viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 overflow-visible">
          <path d={STAR} fill="none" stroke="rgb(255 255 255 / 0.25)" strokeWidth="1.4" strokeLinejoin="round" />
          {place <= count && (
            <motion.path
              d={STAR}
              fill="var(--tape)"
              initial={{ scale: 0, rotate: -70 }}
              animate={seen ? { scale: 1, rotate: 0 } : {}}
              transition={{ type: "spring", stiffness: 420, damping: 13, delay: place * 0.13 }}
              style={{ transformOrigin: "12px 12px" }}
            />
          )}
        </svg>
      ))}
    </div>
  );
}

/** His own hand: "T.A" and a small robot head. */
function Signature({ on }) {
  const draw = (delay) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: on ? { pathLength: 1, opacity: 1 } : {},
    transition: { delay, duration: 0.7, ease: "easeInOut", opacity: { delay, duration: 0.01 } },
  });
  return (
    <svg viewBox="0 0 190 70" role="img" aria-label="T.A Core" className="mt-1 h-20 w-52 text-cyan" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M10 20c14-6 32-8 46-6M34 16c-2 16-5 28-10 40" {...draw(0.9)} />
      <motion.path d="M56 54l.5.5" {...draw(1.5)} />
      <motion.path d="M66 56c10-14 18-28 24-44 3 16 8 30 16 44M74 40c10-2 18-2 26 0" {...draw(1.6)} />
      <motion.path d="M124 26h40c5 0 8 3 8 8v14c0 5-3 8-8 8h-40c-5 0-8-3-8-8V34c0-5 3-8 8-8ZM144 26V14M135 38v6M153 38v6" {...draw(2.3)} />
      <motion.path d="M4 64c50-6 120-6 182-2" strokeWidth="2" {...draw(3)} />
    </svg>
  );
}
