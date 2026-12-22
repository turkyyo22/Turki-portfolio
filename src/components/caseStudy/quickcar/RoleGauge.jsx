"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

import { ROLE_AREAS, SHARE } from "@/lib/caseStudies/carRental";
import { format } from "@/lib/i18n";
import { Reveal, SmallMotion, cardClass } from "../motionKit";

// The dial's arc: a circle of radius 90 around (120, 120), from 150° round to 390°.
const START = 150;
const SWEEP = 240;
const angleOf = (percent) => START + (percent / 100) * SWEEP;
const pointAt = (angle, radius) => {
  const radians = (angle * Math.PI) / 180;
  return [120 + radius * Math.cos(radians), 120 + radius * Math.sin(radians)].map((value) => Math.round(value * 100) / 100);
};
const arc = (from, to, radius) => {
  const [a, b] = [angleOf(from), angleOf(to)];
  return `M${pointAt(a, radius).join(" ")} A${radius} ${radius} 0 ${b - a > 180 ? 1 : 0} 1 ${pointAt(b, radius).join(" ")}`;
};
const TICKS = Array.from({ length: 11 }, (_, index) => index * 10);

/** Turki's share of the work on a speedometer, and the parts of the project he worked on. */
export default function RoleGauge({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const middle = (SHARE.from + SHARE.to) / 2;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
      <Reveal className="text-center">
        <SmallMotion>
          <div ref={ref} dir="ltr" className="relative mx-auto w-[min(20rem,82vw)]">
            <svg viewBox="0 0 240 196" role="img" aria-label={format(copy.gaugeAlt, SHARE)} className="block w-full">
              <path d={arc(0, 100, 90)} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" strokeLinecap="round" />
              <motion.path
                d={arc(0, SHARE.to, 90)}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                className="stroke-cyan"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={seen ? { pathLength: 1, opacity: 1 } : undefined}
                transition={{ pathLength: { duration: 1.5, delay: 0.2, ease: [0.5, 0, 0.2, 1] }, opacity: { duration: 0.1, delay: 0.2 } }}
              />
              {TICKS.map((percent) => {
                const [x1, y1] = pointAt(angleOf(percent), 78);
                const [x2, y2] = pointAt(angleOf(percent), 71);
                const [x, y] = pointAt(angleOf(percent), 59);
                const mine = percent >= SHARE.from && percent <= SHARE.to;
                return (
                  <g key={percent}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={mine ? 1 : 0.4} strokeWidth="2" />
                    {percent % 20 === 0 && (
                      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill="#fff" fillOpacity={mine ? 1 : 0.6} className="font-mono">
                        {percent}
                      </text>
                    )}
                  </g>
                );
              })}
              {/* The needle points right at 0°, so turning it by the angle aims it at the number. */}
              <motion.g
                style={{ originX: "120px", originY: "120px", transformBox: "view-box" }}
                initial={{ rotate: angleOf(0) }}
                animate={seen ? { rotate: angleOf(middle) } : undefined}
                transition={{ type: "spring", stiffness: 26, damping: 6, delay: 0.2 }}
              >
                <path d="M108 117 L200 119.2 L200 120.8 L108 123 Z" fill="#fff" />
              </motion.g>
              <circle cx="120" cy="120" r="9" className="fill-cyan" />
              <circle cx="120" cy="120" r="3.5" fill="#0b1322" />
            </svg>
            <p className="absolute inset-x-0 bottom-0 text-3xl font-bold text-white">
              {SHARE.from}–{SHARE.to}%
            </p>
          </div>
        </SmallMotion>
        <p className="mt-2 font-semibold text-white">{copy.gaugeLabel}</p>
        <p className="mt-1 text-sm text-muted">{copy.gaugeNote}</p>
      </Reveal>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ROLE_AREAS.map((id, index) => (
          <li key={id}>
            <Reveal delay={index * 0.08} className={`${cardClass} h-full`}>
              <h3 className="text-lg font-bold text-white">{copy.areas[id].title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{copy.areas[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
