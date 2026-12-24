"use client";

import { ViewTransition, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

import { askAssistant } from "@/lib/assistant/events";
import { caseStudyTransition } from "@/lib/caseStudies";
import { STACK, versionShot } from "@/lib/caseStudies/portfolio";
import { scrollToId, scrollToY } from "@/lib/smoothScroll";
import { Reveal } from "../motionKit";
import { FrameBar } from "../Shot";
import ClassicPage from "./ClassicPage";

const SLUG = "portfolio";
// How much of the header's scroll the change takes. The rest shows the result standing still.
const CHANGE_ENDS = 0.85;
const CHANGE_MS = 1500;

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * The page opens as a simple first website. Scrolling, or pressing its button, spreads
 * today's design over it in a circle that grows out of that button.
 */
export default function PortfolioHero({ copy, lang }) {
  const headerRef = useRef(null);
  const stageRef = useRef(null);
  const buttonRef = useRef(null);
  // "plain" → "changing" → "done"
  const [phase, setPhase] = useState("plain");

  const { scrollYProgress } = useScroll({ target: headerRef, offset: ["start start", "end end"] });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const reach = useMotionValue(0);
  const radius = useTransform(() => easeInOut(Math.min(1, scrollYProgress.get() / CHANGE_ENDS)) * reach.get());
  const clipPath = useMotionTemplate`circle(${radius}px at ${x}px ${y}px)`;

  // The circle starts at the button and has to reach the farthest corner.
  useEffect(() => {
    const stage = stageRef.current;
    const measure = () => {
      // The observer can still fire once while the page is being left.
      if (!buttonRef.current) return;
      const frame = stage.getBoundingClientRect();
      const button = buttonRef.current.getBoundingClientRect();
      const centreX = button.left + button.width / 2 - frame.left;
      const centreY = button.top + button.height / 2 - frame.top;
      x.set(centreX);
      y.set(centreY);
      reach.set(Math.hypot(Math.max(centreX, frame.width - centreX), Math.max(centreY, frame.height - centreY)) + 8);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [x, y, reach]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setPhase(progress >= CHANGE_ENDS ? "done" : progress > 0.12 ? "changing" : "plain");
  });

  const upgrade = () => {
    const header = headerRef.current;
    scrollToY(header.offsetTop + header.offsetHeight - window.innerHeight, CHANGE_MS);
  };

  return (
    <>
      <header ref={headerRef} data-plain-page={phase === "done" ? undefined : ""} className="relative mx-[calc(50%-50vw)] h-[200svh]">
        <ViewTransition name={caseStudyTransition(SLUG)} share="case-morph" default="none">
          <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
            <ClassicPage ref={buttonRef} copy={copy.classic} lang={lang} onUpgrade={upgrade} covered={phase !== "plain"} gone={phase === "done"} />

            <motion.div
              style={{ clipPath }}
              inert={phase === "plain"}
              // Once the simple page is gone, this layer clears and the site's network of dots shows through.
              className={`absolute inset-0 transition-colors duration-700 ${phase === "done" ? "bg-deep/0" : "bg-deep"}`}
            >
              <TodaysHero copy={copy} lang={lang} progress={scrollYProgress} />
            </motion.div>

            <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${phase === "changing" ? "opacity-100" : "opacity-0"}`} fill="none">
              <motion.circle cx={x} cy={y} r={radius} strokeWidth="18" className="stroke-cyan/25" />
              <motion.circle cx={x} cy={y} r={radius} strokeWidth="3" className="stroke-cyan" />
            </svg>
          </div>
        </ViewTransition>
      </header>

      <Reveal className="mt-10">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-[0.6fr_1fr_1.1fr_1.2fr]">
          {copy.facts.map((fact) => (
            <div key={fact.label} className="border-s-2 border-cyan/50 ps-4">
              <dt className="text-xs text-muted">{fact.label}</dt>
              <dd className="mt-1 text-sm font-semibold leading-snug text-white sm:text-base">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ul aria-label={copy.stackLabel} className="mt-7 flex flex-wrap gap-2">
          {STACK.map((name) => (
            <li key={name} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-label text-[11px] text-white/70">
              <bdi>{name}</bdi>
            </li>
          ))}
        </ul>
      </Reveal>
    </>
  );
}

/** What the simple page turns into: the case study's own title, and a window onto the 3D city. */
function TodaysHero({ copy, lang, progress }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-center gap-7 px-4 pb-6 pt-24 sm:px-8 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14">
      <div className="text-center lg:text-start">
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan rtl:tracking-normal">{copy.eyebrow}</p>
        <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1] rtl:leading-[1.3] rtl:lg:leading-[1.25]">{copy.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty leading-relaxed text-muted md:text-lg lg:mx-0">{copy.lead}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
          <button
            type="button"
            onClick={() => askAssistant(copy.askQuestion, { source: "case-study" })}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_20px_rgb(var(--accent-cyan-rgb)/0.3)] transition-all hover:brightness-110 active:scale-95"
          >
            <span aria-hidden="true">✦</span>
            {copy.ask}
          </button>
          <button
            type="button"
            onClick={() => scrollToId("versions")}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95"
          >
            {copy.scroll}
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
      <CityWindow alt={copy.windowAlt} lang={lang} progress={progress} />
    </div>
  );
}

/** The city's gate in a browser frame that turns a little toward the cursor. Pressing it enters the city. */
function CityWindow({ alt, lang, progress }) {
  const reduced = useReducedMotion();
  const side = lang === "ar" ? -1 : 1;
  const turnX = useSpring(0, { stiffness: 120, damping: 18 });
  const turnY = useSpring(0, { stiffness: 120, damping: 18 });
  const rise = useTransform(progress, [0.25, CHANGE_ENDS], [90, 0]);
  const rotateX = useTransform(() => 7 + turnX.get());
  const rotateY = useTransform(() => -13 * side + turnY.get());

  const follow = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    turnY.set(((event.clientX - box.left) / box.width - 0.5) * 16);
    turnX.set(((event.clientY - box.top) / box.height - 0.5) * -12);
  };
  const settle = () => {
    turnX.set(0);
    turnY.set(0);
  };

  return (
    <motion.div style={{ y: rise }} onPointerMove={follow} onPointerLeave={settle} className="mx-auto w-full max-w-md [perspective:1100px] motion-reduce:!transform-none lg:max-w-none [@media(max-height:719px)]:max-lg:hidden">
      <motion.div style={{ rotateX, rotateY }}>
        <Link
          href={`/${lang}/explore`}
          className="group block overflow-hidden rounded-2xl border border-cyan/40 bg-[#0B1322] shadow-[0_30px_80px_rgb(var(--accent-cyan-rgb)/0.22)] transition-colors hover:border-cyan"
        >
          <FrameBar />
          <span className="relative block aspect-[16/10]">
            <Image src={versionShot("gate-after", lang).src} alt={alt} fill sizes="(max-width: 1024px) 90vw, 560px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}
