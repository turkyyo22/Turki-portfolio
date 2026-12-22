"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { DRIFTED_CARS, PRICE_PLACES, priceCopies } from "@/lib/caseStudies/carRental";
import { EASE, Reveal, SmallMotion, cardClass } from "../motionKit";
import CarArt from "./CarArt";

/** One car's price in the four places it was written, and what happens when they all read one source. */
export default function PriceStory({ copy, names, currency }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [index, setIndex] = useState(0);
  const [single, setSingle] = useState(false);
  const car = DRIFTED_CARS[index];
  const copies = priceCopies(car);
  // With one source, the database's card leads and feeds the other three.
  const order = single ? ["store", "feed", "front", "filter", "back"] : PRICE_PLACES;

  return (
    <>
      <Reveal className={cardClass}>
        <div role="group" aria-label={copy.pick} className="flex flex-wrap items-center gap-3">
          <p className="w-full text-sm text-muted sm:w-auto">{copy.pick}</p>
          {DRIFTED_CARS.map((option, position) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={position === index}
              onClick={() => {
                setIndex(position);
                setSingle(false);
              }}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${position === index ? "border-cyan bg-cyan/15 text-white" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
            >
              <CarArt shape={option.shape} paint={option.paint} className="w-14 rtl:-scale-x-100" />
              <bdi>{names[option.id]}</bdi>
            </button>
          ))}
        </div>

        <SmallMotion>
          <ul ref={ref} className="mt-8 grid grid-cols-6 gap-3 lg:grid-cols-12 lg:gap-4">
            {order.map((place) => {
              if (place === "feed") return <Feed key="feed" />;
              const value = single ? car.price : copies[place];
              const wrong = value !== null && value !== car.price;
              const isStore = place === "store";
              const span = single ? (isStore ? "col-span-6 lg:col-span-12 mx-auto w-full max-w-xs" : "col-span-2 lg:col-span-4") : "col-span-3";
              return (
                <motion.li key={place} layout transition={{ duration: 0.7, ease: EASE }} className={`relative ${span}`}>
                  <PriceCard
                    key={`${car.id}-${place}`}
                    place={copy.places[place]}
                    value={value}
                    wrong={wrong && seen}
                    source={single && isStore}
                    compact={single && !isStore}
                    copy={copy}
                    currency={currency}
                  />
                </motion.li>
              );
            })}
          </ul>

          <div className="mt-7 grid gap-5 border-t border-white/10 pt-6 md:grid-cols-[1fr_auto] md:items-center">
            <div aria-live="polite" className="min-h-[4.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={single ? "fixed" : car.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <p className="max-w-2xl text-pretty leading-relaxed text-white md:text-lg">{single ? copy.fixed : copy.effects[car.id]}</p>
                  {single && <p className="mt-2 text-sm text-muted">{copy.fixedNote}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
            <button
              type="button"
              onClick={() => setSingle(!single)}
              className={`rounded-lg px-6 py-3 text-sm font-bold transition-all active:scale-95 ${single ? "border border-white/20 text-white/85 hover:border-cyan/50 hover:text-cyan" : "bg-gradient-to-br from-cyan to-blue text-[#050a15] hover:brightness-110"}`}
            >
              {single ? copy.undo : copy.fix}
            </button>
          </div>
        </SmallMotion>
      </Reveal>

      <Reveal className="mx-auto mt-14 max-w-3xl text-center">
        <h3 className="text-sm font-semibold text-cyan">{copy.lessonTitle}</h3>
        <p className="mt-3 text-balance text-xl font-bold leading-relaxed text-white md:text-2xl md:leading-relaxed">{copy.lesson}</p>
      </Reveal>
    </>
  );
}

function PriceCard({ place, value, wrong, source, compact, copy, currency }) {
  return (
    <motion.div
      layout
      // A copy that disagrees shakes when it is first seen.
      animate={wrong ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.5, delay: wrong ? 0.55 : 0, layout: { duration: 0.7, ease: EASE } }}
      className={`flex h-full flex-col justify-between rounded-xl border transition-colors duration-500 ${compact ? "p-3 sm:p-4" : "min-h-[10rem] p-4 sm:p-5"} ${
        wrong ? "border-rose-400/70 bg-rose-400/10 delay-500" : source ? "border-cyan bg-[color-mix(in_srgb,var(--accent-cyan)_14%,#0b1322)]" : "border-white/15 bg-[#0e1829]"
      }`}
    >
      <motion.div layout="position">
        <p className={`font-bold text-white ${compact ? "text-xs sm:text-base" : ""}`}>{place.title}</p>
        <p className={`mt-1 text-xs leading-relaxed text-muted sm:text-sm ${compact ? "hidden sm:block" : ""}`}>{place.text}</p>
      </motion.div>
      <motion.div layout="position" className="mt-3">
        <span className="block overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={String(value)}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className={`flex items-baseline gap-1.5 font-bold ${wrong ? "text-rose-300" : "text-white"} ${compact ? "text-lg sm:text-3xl" : "text-3xl"}`}
            >
              {value === null ? (
                <span className="text-lg text-white/60">{copy.unknown}</span>
              ) : (
                <>
                  <bdi dir="ltr" className="tabular-nums">
                    {value.toLocaleString("en-US")}
                  </bdi>
                  <span className="text-xs opacity-75">{currency}</span>
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </span>
        {!compact && (
          <span className={`mt-1 block text-xs font-bold text-rose-300 transition-opacity duration-300 ${wrong ? "opacity-100 delay-500" : "opacity-0"}`}>
            <span aria-hidden="true">✕ </span>
            {wrong && copy.different}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}

/** Three lines that carry the source's price down to the middle of each reader's column. */
function Feed() {
  return (
    <motion.li
      aria-hidden="true"
      // Uncovered from the top, since a stretched drawing cannot measure its own lines.
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      transition={{ duration: 0.6, delay: 0.5, ease: "easeInOut" }}
      className="col-span-full -my-3 h-11 lg:-my-4 lg:h-16"
    >
      <svg viewBox="0 0 300 40" preserveAspectRatio="none" fill="none" strokeWidth="2.5" className="block h-full w-full stroke-cyan">
        {["M150 0 C150 26 49 12 49 40", "M150 0 L150 40", "M150 0 C150 26 251 12 251 40"].map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </motion.li>
  );
}
