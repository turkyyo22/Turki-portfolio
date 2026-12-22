"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, motion, useInView, useMotionTemplate, useMotionValue } from "framer-motion";

import { REVIEW_CASES, versionShot } from "@/lib/caseStudies/portfolio";
import { EASE, Reveal, SmallMotion } from "../motionKit";

/** What Turki sent back: the city before and after his note, then three smaller cases. */
export default function SentBack({ copy, lang }) {
  const quoted = (words) => (lang === "ar" ? `«${words}»` : `“${words}”`);

  return (
    <>
      <Reveal amount={0.15}>
        <figure>
          <figcaption className="mb-6 grid gap-3 md:grid-cols-[1.1fr_1fr] md:items-end md:gap-10">
            <Quote words={quoted(copy.city.quote)} label={copy.myWords} date={copy.city.date} large />
            <p className="leading-relaxed text-muted">{copy.city.text}</p>
          </figcaption>
          <BeforeAfter copy={copy.city} lang={lang} />
        </figure>
      </Reveal>

      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {REVIEW_CASES.map((id, index) => (
          <li key={id}>
            <Reveal delay={index * 0.1} className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0B1322]/80 p-5 sm:p-6">
              <SmallMotion>
                <CaseArt id={id} />
              </SmallMotion>
              <div className="mt-5 flex-1">
                <Quote words={quoted(copy.cases[id].quote)} label={copy.myWords} date={copy.cases[id].date} />
              </div>
              <p className="mt-4 border-t border-white/10 pt-4 leading-relaxed text-muted">{copy.cases[id].text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

function Quote({ words, label, date, large = false }) {
  return (
    <div>
      <p className="text-sm text-cyan">
        <span className="font-bold">{label}</span> · {date}
      </p>
      <blockquote className={`mt-2 text-balance font-bold text-white ${large ? "text-2xl leading-snug md:text-3xl md:leading-snug" : "text-lg leading-relaxed"}`}>{words}</blockquote>
    </div>
  );
}

/** Two pictures of one spot, the older one uncovered as far as the line. The line follows a slider that covers the picture. */
function BeforeAfter({ copy, lang }) {
  const ref = useRef(null);
  const slider = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const cut = useMotionValue(100);
  const isRtl = lang === "ar";
  const line = useMotionTemplate`${cut}%`;
  const hidden = useMotionTemplate`calc(100% - ${cut}%)`;
  // The older picture sits where reading starts.
  const fromStart = useMotionTemplate`inset(0 ${hidden} 0 0)`;
  const fromEnd = useMotionTemplate`inset(0 0 0 ${hidden})`;

  // It opens on the older picture, then uncovers the new one.
  useEffect(() => {
    if (!seen) return undefined;
    const controls = animate(cut, 46, {
      duration: 1.8,
      delay: 0.5,
      ease: EASE,
      onUpdate: (value) => {
        slider.current.value = value;
      },
    });
    const stop = () => controls.stop();
    const input = slider.current;
    input.addEventListener("pointerdown", stop);
    return () => {
      stop();
      input.removeEventListener("pointerdown", stop);
    };
  }, [seen, cut]);

  return (
    <div ref={ref} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 focus-within:border-cyan sm:aspect-[16/9]">
      <Image src={versionShot("gate-after", lang).src} alt={copy.afterAlt} fill sizes="(max-width: 1152px) 95vw, 1088px" className="object-cover" />
      <motion.div style={{ clipPath: isRtl ? fromEnd : fromStart }} className="absolute inset-0">
        <Image src={versionShot("gate-before", lang).src} alt={copy.beforeAlt} fill sizes="(max-width: 1152px) 95vw, 1088px" className="object-cover" />
      </motion.div>
      <span className="absolute start-3 top-3 rounded-lg bg-black/70 px-3 py-1.5 text-sm font-bold text-white sm:start-5 sm:top-5">{copy.before}</span>
      <span className="absolute end-3 top-3 rounded-lg bg-cyan px-3 py-1.5 text-sm font-bold text-[#050a15] sm:end-5 sm:top-5">{copy.after}</span>
      <motion.span aria-hidden="true" style={{ insetInlineStart: line }} className="pointer-events-none absolute inset-y-0 w-0">
        <span className="absolute inset-y-0 -ms-px w-0.5 bg-white shadow-[0_0_18px_rgb(0_0_0/0.7)]" />
        <span className="absolute start-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#050a15] shadow-[0_4px_20px_rgb(0_0_0/0.5)] ltr:-translate-x-1/2 rtl:translate-x-1/2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </motion.span>
      <input
        ref={slider}
        type="range"
        min="0"
        max="100"
        step="any"
        defaultValue="100"
        aria-label={copy.slider}
        onChange={(event) => cut.set(Number(event.target.value))}
        // Swiping up or down on a phone still scrolls the page.
        className="absolute inset-0 m-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}

const NET = [
  [30, 34],
  [78, 20],
  [120, 58],
  [66, 78],
  [170, 26],
  [204, 70],
  [250, 36],
  [150, 96],
  [268, 88],
];
const NET_LINKS = [
  [0, 1],
  [0, 3],
  [1, 2],
  [2, 3],
  [2, 4],
  [4, 5],
  [5, 6],
  [2, 7],
  [5, 7],
  [6, 8],
  [5, 8],
];

/** A small drawing of what went wrong and how it ended. It plays once, when it is first seen. */
function CaseArt({ id }) {
  const seenOnce = { initial: "before", whileInView: "after", viewport: { once: true, amount: 0.9 } };

  if (id === "background") {
    return (
      <motion.svg {...seenOnce} aria-hidden="true" viewBox="0 0 300 116" className="w-full rounded-xl bg-deep">
        <motion.g variants={{ before: { opacity: 1 }, after: { opacity: [1, 1, 0, 0, 1], transition: { duration: 3.2, times: [0, 0.2, 0.32, 0.7, 1] } } }} className="stroke-cyan">
          {NET_LINKS.map(([from, to]) => (
            <line key={`${from}-${to}`} x1={NET[from][0]} y1={NET[from][1]} x2={NET[to][0]} y2={NET[to][1]} strokeOpacity="0.5" />
          ))}
          {NET.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="3.5" stroke="none" className="fill-cyan" />
          ))}
        </motion.g>
      </motion.svg>
    );
  }
  if (id === "phone") {
    return (
      <motion.svg {...seenOnce} aria-hidden="true" viewBox="0 0 300 116" className="w-full rounded-xl bg-deep">
        <path d="M78 116V26a14 14 0 0 1 14-14h116a14 14 0 0 1 14 14v90" fill="#0e1829" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
        <rect x="92" y="28" width="68" height="16" rx="8" fill="#ffffff" fillOpacity="0.14" />
        <rect x="132" y="50" width="76" height="16" rx="8" className="fill-cyan/40" />
        <rect x="92" y="80" width="82" height="26" rx="8" fill="#ffffff" fillOpacity="0.1" />
        <rect x="182" y="80" width="26" height="26" rx="8" className="fill-cyan" />
        <path d="m190 93 11-5-4 11-2-5-5-1Z" fill="#050a15" />
        {/* The back-to-top button, which used to cover the send button. */}
        <motion.g variants={{ before: { y: 0, opacity: 1 }, after: { y: [0, 0, 40], opacity: [1, 1, 0], transition: { duration: 2, times: [0, 0.5, 1] } } }}>
          <circle cx="197" cy="90" r="17" fill="#3a1622" stroke="#fb7185" strokeWidth="2" />
          <path d="m190 93 7-7 7 7" fill="none" stroke="#fecdd3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      </motion.svg>
    );
  }
  return (
    <motion.svg {...seenOnce} aria-hidden="true" viewBox="0 0 300 116" className="w-full rounded-xl bg-deep">
      <circle cx="58" cy="58" r="21" className="fill-cyan" />
      <circle cx="119" cy="58" r="21" fill="#A855F7" />
      <motion.circle cx="180" cy="58" r="21" variants={{ before: { fill: "#C0C7D1", scale: 1 }, after: { fill: ["#C0C7D1", "#C0C7D1", "#34D399"], scale: [1, 0.6, 1.2, 1], transition: { duration: 1.6, delay: 0.5 } } }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
      <circle cx="241" cy="58" r="21" fill="#D97706" />
    </motion.svg>
  );
}
