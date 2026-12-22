"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

import CarArt from "./CarArt";
import { CAR_SHAPES } from "./carShapes";
import { EASE, SmallMotion } from "../motionKit";

const CRUISE = 80; // km/h
const PIXELS = 0.0042; // road pixels per millisecond at 1 km/h
const FAR = 760;
const NEAR = 640;
const LANE = 96;

const noUpdates = () => () => {};

/**
 * A night road the visitor can drive. One number, the speed, moves everything:
 * the skyline, the palms, the lane marks, the wheels, the body's lean and the dial.
 */
export default function DriveScene({ copy, isRtl }) {
  const ref = useRef(null);
  const dial = useRef(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState(null);
  // It sets off by itself, unless the visitor asked for less motion. The server cannot
  // know that, so the page always arrives with the car parked.
  const onScreen = useSyncExternalStore(noUpdates, () => true, () => false);
  const driving = choice ?? (onScreen && !reduced);

  const speed = useSpring(0, { stiffness: 30, damping: 13 });
  const distance = useMotionValue(0);
  useEffect(() => {
    speed.set(driving && visible ? CRUISE : 0);
  }, [driving, visible, speed]);
  useAnimationFrame((_, delta) => {
    const now = speed.get();
    if (visible && now > 0.2) distance.set(distance.get() + now * Math.min(delta, 50) * PIXELS);
  });
  useMotionValueEvent(speed, "change", (now) => {
    if (dial.current) dial.current.textContent = Math.max(0, Math.round(now));
  });

  // The far layers stay still with reduced motion; the wheels and the lane marks are enough.
  const depth = reduced ? 0 : 1;
  const far = useTransform(distance, (d) => -((d * 0.08 * depth) % FAR));
  const near = useTransform(distance, (d) => -((d * 0.5 * depth) % NEAR));
  const lane = useTransform(distance, (d) => -(d % LANE));
  const spin = useTransform(distance, (d) => d * 1.9);
  const lean = useTransform(useVelocity(speed), [-70, 0, 70], [1.7, 0, -1.7]);

  return (
    <div ref={ref} className="relative h-[clamp(14rem,31svh,20rem)] w-full overflow-hidden">
      {/* Everything drawn is mirrored in Arabic, so the car drives in the reading direction. */}
      <div role="img" aria-label={copy.sceneAlt} className={`absolute inset-0 ${isRtl ? "-scale-x-100" : ""}`}>
        <Layer x={far} tile={FAR} height={170} className="bottom-[4.5rem] text-cyan/25">
          <Skyline />
        </Layer>
        <span className="absolute inset-x-0 bottom-[4.5rem] h-24 bg-gradient-to-t from-cyan/15 to-transparent" />
        <Layer x={near} tile={NEAR} height={130} className="bottom-[4.5rem] text-[color-mix(in_srgb,var(--accent-cyan)_16%,#060b14)]">
          <Roadside />
        </Layer>
        <span className="absolute inset-x-0 bottom-0 h-[4.6rem] border-t border-cyan/40 bg-gradient-to-b from-[#121a28] to-[#070b13]" />
        <Layer x={lane} tile={LANE} height={4} className="bottom-6 text-white/55">
          <rect width="52" height="4" rx="2" fill="currentColor" />
        </Layer>

        <div className="absolute inset-x-0 bottom-[1.9rem] flex justify-center">
          <motion.div initial={{ x: "-70vw" }} animate={{ x: 0 }} transition={{ duration: 2, ease: EASE }} className="relative w-[clamp(12.5rem,26vw,20rem)]">
            <Beam on={driving} />
            <SmallMotion>
              <CarArt paint="var(--accent-cyan)" lit={driving} spin={spin} bodyStyle={{ rotate: lean }} className="relative block w-full" />
            </SmallMotion>
          </motion.div>
        </div>
      </div>

      {/* Always on the right: the assistant's button lives in the left corner, in both languages. */}
      <div dir="ltr" className="absolute bottom-3 right-3 flex flex-col items-center gap-2 sm:bottom-1 sm:right-8 sm:flex-row sm:gap-4">
        <p className="text-center font-mono leading-none text-white">
          <span ref={dial} className="text-2xl font-bold tabular-nums">
            0
          </span>
          <span className="mt-1 block text-[10px] text-white/60">{copy.speed}</span>
        </p>
        <button
          type="button"
          onClick={() => setChoice(!driving)}
          aria-pressed={driving}
          className={`relative grid h-16 w-16 place-items-center rounded-full border-2 bg-[#0a1220] p-1 text-center text-[11px] font-bold leading-tight text-white transition-all duration-300 active:scale-90 ${
            driving ? "border-cyan shadow-[0_0_16px_rgb(var(--accent-cyan-rgb)/0.45)]" : "border-white/35 hover:border-cyan"
          }`}
        >
          {driving ? copy.stop : copy.start}
        </button>
      </div>
    </div>
  );
}

/** One strip of scenery: a tile repeated past the right edge, so it can slide by one tile and loop. */
function Layer({ x, tile, height, className, children }) {
  const id = useId();
  return (
    <SmallMotion>
      <motion.svg aria-hidden="true" style={{ x, width: `calc(100% + ${tile}px)`, height }} className={`absolute left-0 max-w-none ${className}`}>
        <defs>
          <pattern id={id} width={tile} height={height} patternUnits="userSpaceOnUse">
            {children}
          </pattern>
        </defs>
        <rect width="100%" height={height} fill={`url(#${id})`} />
      </motion.svg>
    </SmallMotion>
  );
}

// x, width, height of each building on the 760-wide tile.
const TOWERS = [
  [0, 46, 62], [52, 34, 96], [92, 58, 48], [156, 30, 118], [192, 52, 74], [290, 40, 88],
  [336, 62, 56], [404, 28, 126], [438, 48, 80], [492, 66, 44], [564, 36, 104], [606, 50, 66], [662, 32, 90], [700, 54, 52],
];

function Skyline() {
  return (
    <g fill="currentColor">
      {TOWERS.map(([x, width, height]) => (
        <g key={x}>
          <rect x={x} y={170 - height} width={width} height={height} />
          {Array.from({ length: Math.floor(height / 16) }, (_, row) => (
            <rect
              key={row}
              x={x + 6 + ((row * 11) % Math.max(8, width - 18))}
              y={170 - height + 8 + row * 15}
              width="5"
              height="4"
              className="fill-cyan"
              opacity="0.8"
            />
          ))}
        </g>
      ))}
      {/* A tower with an opening near its top, like Riyadh's Kingdom Centre. */}
      <path d="M250 170 L250 40 C250 24 256 14 262 10 C262 34 274 34 274 10 C280 14 286 24 286 40 L286 170 Z" />
    </g>
  );
}

const PALMS = [70, 300, 520];
const LAMPS = [180, 410, 610];

function Roadside() {
  return (
    <>
      {PALMS.map((x, index) => (
        <g key={x} transform={`translate(${x} ${index % 2 ? 26 : 10})`} fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M0 120 C4 90 -2 60 2 32" strokeWidth="6" />
          <g strokeWidth="5">
            <path d="M2 32 C-12 18 -28 20 -38 34" />
            <path d="M2 32 C-8 12 -22 6 -34 12" />
            <path d="M2 32 C4 12 14 2 26 2" />
            <path d="M2 32 C16 18 32 20 42 34" />
            <path d="M2 32 C-6 34 -18 42 -22 54" />
            <path d="M2 32 C10 34 22 42 26 54" />
          </g>
        </g>
      ))}
      {LAMPS.map((x) => (
        <g key={x}>
          <path d={`M${x} 130 L${x} 34 C${x} 22 ${x + 10} 20 ${x + 26} 22`} fill="none" stroke="currentColor" strokeWidth="3.5" />
          <ellipse cx={x + 28} cy="24" rx="8" ry="3" fill="#ffe9b0" />
          <path d={`M${x + 22} 26 L${x + 34} 26 L${x + 58} 130 L${x - 2} 130 Z`} fill="#ffe9b0" opacity="0.07" />
        </g>
      ))}
    </>
  );
}

/** The headlights' beam, from the lamp to the road ahead. */
function Beam({ on }) {
  const id = useId();
  const [x, y] = CAR_SHAPES.sedan.lampAt;
  return (
    <svg viewBox="0 0 260 100" aria-hidden="true" className={`absolute inset-0 overflow-visible transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#fff6cf" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff6cf" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M${x} ${y - 2} L${x + 190} ${y - 16} L${x + 190} ${y + 40} L${x} ${y + 4} Z`} fill={`url(#${id})`} />
    </svg>
  );
}
