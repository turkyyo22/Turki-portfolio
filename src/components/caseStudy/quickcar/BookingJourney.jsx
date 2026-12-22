"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";

import { JOURNEY } from "@/lib/caseStudies/carRental";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "../motionKit";
import Shot from "../Shot";

/** The booking as a road: scrolling drives the car down it, past the four screens of a booking. */
export default function BookingJourney({ copy, isRtl }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 45%", "end 55%"] });
  const ride = useSpring(scrollYProgress, { stiffness: 90, damping: 22, restDelta: 0.0005 });
  const top = useTransform(ride, (value) => `${value * 100}%`);

  return (
    <div ref={ref} className="relative">
      <div aria-hidden="true" className="absolute inset-y-0 start-0 w-11 lg:start-1/2 lg:w-16 lg:ltr:-translate-x-1/2 lg:rtl:translate-x-1/2">
        <span className="absolute inset-0 rounded-full border-x border-white/15 bg-[#0d1420]" />
        <span className="absolute inset-y-6 left-1/2 w-[3px] -translate-x-1/2 bg-[linear-gradient(rgb(255_255_255/0.35)_55%,transparent_55%)] bg-[length:3px_36px]" />
        {/* The road already driven. */}
        <motion.span style={{ scaleY: ride }} className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-cyan/0 via-cyan/15 to-cyan/35" />
        <motion.span style={{ top }} className="absolute left-1/2 z-10 block w-8 -translate-x-1/2 -translate-y-1/2 lg:w-10">
          <TopViewCar />
        </motion.span>
      </div>

      <ol className="relative space-y-20 py-10 lg:space-y-28 lg:py-16">
        {JOURNEY.map((stop, index) => (
          <Stop key={stop.id} stop={stop} index={index} copy={copy} isRtl={isRtl} />
        ))}
      </ol>
    </div>
  );
}

function Stop({ stop, index, copy, isRtl }) {
  const ref = useRef(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -42% 0px" });
  const { title, text } = copy.stops[stop.id];
  const flipped = index % 2 === 1;
  const tall = stop.shot.height > stop.shot.width;
  // Each picture swings in from its own side of the road.
  const side = (flipped ? -1 : 1) * (isRtl ? -1 : 1);

  return (
    <li ref={ref} className="grid items-center gap-6 ps-16 lg:grid-cols-[1fr_8rem_1fr] lg:gap-0 lg:ps-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={reached ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.6, ease: EASE }}
        className={`lg:row-start-1 ${flipped ? "lg:col-start-3" : "lg:col-start-1 lg:text-end"}`}
      >
        <SmallMotion>
          <motion.p
            initial={{ scale: 0.6 }}
            animate={reached ? { scale: 1 } : undefined}
            transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.1 }}
            className={`inline-block rounded-md border-2 px-3 py-1 text-xs font-bold transition-colors duration-500 ${reached ? "border-cyan bg-cyan text-[#050a15]" : "border-white/20 text-white/50"}`}
          >
            {format(copy.stop, { n: index + 1 })}
          </motion.p>
        </SmallMotion>
        <h3 className="mt-4 text-2xl font-bold text-white md:text-3xl">{title}</h3>
        <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted lg:inline-block">{text}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: side * 90, rotate: side * 5 }}
        animate={reached ? { opacity: 1, x: 0, rotate: 0 } : undefined}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
        className={`lg:row-start-1 ${flipped ? "lg:col-start-1" : "lg:col-start-3"} ${tall ? "max-w-sm lg:w-full" : ""} ${tall && flipped ? "lg:justify-self-end" : ""}`}
      >
        <Shot shot={stop.shot} title={title} copy={copy} className={tall ? "aspect-[1/1]" : "aspect-[5/3]"} />
      </motion.div>
    </li>
  );
}

/** The car from above, driving down the page. */
function TopViewCar() {
  return (
    <svg viewBox="0 0 44 84" className="block w-full overflow-visible">
      <path d="M10 80 L2 116 H42 L34 80 Z" className="fill-cyan" opacity="0.16" />
      <rect x="1" y="14" width="6" height="14" rx="2" fill="#05080d" />
      <rect x="37" y="14" width="6" height="14" rx="2" fill="#05080d" />
      <rect x="1" y="56" width="6" height="14" rx="2" fill="#05080d" />
      <rect x="37" y="56" width="6" height="14" rx="2" fill="#05080d" />
      <path d="M8 4 C14 0 30 0 36 4 C40 12 40 22 39 32 L40 66 C40 78 34 83 22 83 C10 83 4 78 4 66 L5 32 C4 22 4 12 8 4 Z" className="fill-cyan" />
      <path d="M8 4 C14 0 30 0 36 4 C40 12 40 22 39 32 L40 66 C40 78 34 83 22 83 Z" fill="#000" opacity="0.16" />
      <path d="M9 54 C16 60 28 60 35 54 L32 45 C26 48 18 48 12 45 Z" fill="#0b1322" />
      <path d="M11 17 C17 13 27 13 33 17 L31 24 C25 22 19 22 13 24 Z" fill="#0b1322" />
      <rect x="12" y="26" width="20" height="18" rx="5" fill="#fff" opacity="0.22" />
      <rect x="7" y="76" width="8" height="4" rx="2" fill="#fffbe6" />
      <rect x="29" y="76" width="8" height="4" rx="2" fill="#fffbe6" />
      <rect x="9" y="3" width="8" height="3" rx="1.5" fill="#ff4d5e" />
      <rect x="27" y="3" width="8" height="3" rx="1.5" fill="#ff4d5e" />
    </svg>
  );
}
