"use client";

import { useId } from "react";
import { motion } from "framer-motion";

import { CAR_SHAPES, CAR_VIEW_BOX, WHEEL_RADIUS } from "./carShapes";

const WHEEL_Y = 78;
const SPOKES = [0, 72, 144, 216, 288];

/**
 * A car seen from the side, facing right. `paint` is any CSS colour. `spin` (degrees)
 * turns the wheels and `bodyStyle` leans the body over them; both take motion values.
 */
export default function CarArt({ shape = "sedan", paint, lit = false, spin, bodyStyle, className = "" }) {
  const id = useId();
  const { body, glass, seams, handles, wheels, lamp, tail } = CAR_SHAPES[shape];

  return (
    <svg viewBox={CAR_VIEW_BOX} aria-hidden="true" className={`overflow-visible ${className}`}>
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b6b80" />
          <stop offset="0.45" stopColor="#1a2433" />
          <stop offset="1" stopColor="#0b1019" />
        </linearGradient>
        <clipPath id={`${id}-body`}>
          <path d={body} />
        </clipPath>
      </defs>

      <ellipse cx="130" cy="95" rx="116" ry="4" fill="#000" opacity="0.45" />

      <motion.g style={bodyStyle}>
        <path d={body} style={{ fill: paint }} />
        <path d={body} fill={`url(#${id}-shade)`} stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" />
        <g clipPath={`url(#${id}-body)`}>
          <path d="M0 68 H260 V80 H0 Z" fill="#05080d" opacity="0.6" />
          <path d="M20 53 C90 47 180 47 244 55" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />
          {wheels.map((x) => (
            <circle key={x} cx={x} cy={WHEEL_Y} r={WHEEL_RADIUS + 3.5} fill="#05080d" />
          ))}
        </g>
        {glass.map((d) => (
          <path key={d} d={d} fill={`url(#${id}-glass)`} stroke="#000" strokeOpacity="0.4" strokeWidth="1" />
        ))}
        {seams.map((d) => (
          <path key={d} d={d} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1" />
        ))}
        {handles.map(([x, y]) => (
          <rect key={x} x={x} y={y} width="11" height="2.2" rx="1.1" fill="#fff" fillOpacity="0.45" />
        ))}
        <path d={lamp} fill={lit ? "#fffbe6" : "#dfe6ee"} className="transition-[fill] duration-300" />
        <path d={tail} fill={lit ? "#ff4d5e" : "#8f1d2b"} className="transition-[fill] duration-300" />
      </motion.g>

      {wheels.map((x) => (
        // Framer turns each wheel around its own centre.
        <motion.g key={x} style={{ rotate: spin }}>
          <circle cx={x} cy={WHEEL_Y} r={WHEEL_RADIUS} fill="#0a0d12" stroke="#2a303a" strokeWidth="1.5" />
          <circle cx={x} cy={WHEEL_Y} r={WHEEL_RADIUS - 5} fill="#1c222c" stroke="#aeb7c4" strokeWidth="1.4" />
          {SPOKES.map((angle) => (
            <line
              key={angle}
              x1={x}
              y1={WHEEL_Y}
              x2={x}
              y2={WHEEL_Y - WHEEL_RADIUS + 5.6}
              stroke="#c5cdd8"
              strokeWidth="2.2"
              transform={`rotate(${angle} ${x} ${WHEEL_Y})`}
            />
          ))}
          <circle cx={x} cy={WHEEL_Y} r="2.6" fill="#e6ebf2" />
        </motion.g>
      ))}
    </svg>
  );
}
