"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";

import { PDFS, STEPS, stepShot } from "@/lib/caseStudies/sevenSeconds";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion } from "../motionKit";
import { ShotDialog } from "../Shot";
import { creamClass, paperClass } from "./brand";

// The last card is the way in for people without a CV, so it is not one of the numbered steps.
const NUMBERED = STEPS.length - 1;

/** The product as a pile of cards: each step slides over the one before it, which sinks back a little. */
export default function ProductPath({ copy, lang }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <>
      <ol ref={ref} className="space-y-8">
        {STEPS.map((step, index) => (
          <StepCard key={step.id} step={step} index={index} copy={copy} lang={lang} progress={scrollYProgress} />
        ))}
      </ol>
      <Output copy={copy} />
    </>
  );
}

function StepCard({ step, index, copy, lang, progress }) {
  const [open, setOpen] = useState(false);
  const { title, text } = copy.steps[step.id];
  const shot = stepShot(step, lang);
  const depth = STEPS.length - 1 - index;
  const scale = useTransform(progress, [index / STEPS.length, 1], [1, 1 - depth * 0.022]);

  return (
    <li className="sticky [@media(max-height:560px)]:static" style={{ top: `calc(5.5rem + ${index * 7}px)` }}>
      <motion.div
        style={{ scale }}
        className={`flex h-[min(37rem,calc(100svh-10rem))] min-h-[24rem] origin-top flex-col overflow-hidden rounded-3xl border border-[#d9cfba] shadow-[0_-14px_40px_rgb(0_0_0/0.35)] lg:grid lg:grid-cols-[0.8fr_1.2fr] ${creamClass}`}
      >
        <div className="flex flex-col p-6 pb-3 sm:p-8 sm:pb-4 lg:justify-center lg:p-12">
          <p className="font-bold text-[#96531f]">{index < NUMBERED ? format(copy.step, { n: index + 1 }) : copy.otherWay}</p>
          <h3 className="mt-1 text-balance text-xl font-bold leading-snug text-[#1b4d3e] sm:text-2xl lg:mt-3 lg:text-4xl lg:leading-[1.2] rtl:lg:leading-[1.35]">{title}</h3>
          <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-[#3d3d37] sm:text-base lg:mt-4 lg:text-lg">{text}</p>
          <SevenMarks count={index < NUMBERED ? index + 1 : NUMBERED} />
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={format(copy.enlarge, { title })}
          className={`group relative m-4 mt-1 min-h-0 flex-1 overflow-hidden rounded-2xl focus-visible:outline-[#c4783a] sm:m-6 sm:mt-2 lg:m-8 lg:ms-0 ${shot.phone ? "sm:mx-auto sm:w-80 lg:w-[22rem]" : ""}`}
        >
          <Image
            src={shot.src}
            alt=""
            fill
            sizes="(max-width: 1024px) 90vw, 620px"
            className={`transition-transform duration-700 ease-out group-hover:scale-[1.03] ${shotFit(shot)}`}
          />
        </button>
      </motion.div>
      <ShotDialog open={open} onClose={() => setOpen(false)} shot={shot} title={title} closeLabel={copy.close} />
    </li>
  );
}

/** Wide screens are shown whole. Tall ones keep the frame's width, and show their top or their end. */
function shotFit(shot) {
  if (shot.end) return "!top-auto !h-auto";
  return shot.width / shot.height > 1.2 ? "object-contain" : "!bottom-auto !h-auto";
}

/** Seven short marks, one more filled on every card: the product's seven steps, and its name. */
function SevenMarks({ count }) {
  return (
    <SmallMotion>
      <span aria-hidden="true" className="mt-4 flex gap-1.5 lg:mt-8">
        {Array.from({ length: NUMBERED }, (_, index) => (
          <span key={index} className="h-1.5 w-6 overflow-hidden rounded-full bg-[#1b4d3e]/15 lg:w-8">
            {index < count && (
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.25 + index * 0.09, ease: EASE }}
                className="block h-full bg-[#c4783a] ltr:origin-left rtl:origin-right"
              />
            )}
          </span>
        ))}
      </span>
    </SmallMotion>
  );
}

function Output({ copy }) {
  return (
    <div className="mt-24 grid items-center gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
      <Reveal>
        <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.output.title}</h3>
        <p className="mt-4 text-pretty leading-relaxed text-muted md:text-lg">{copy.output.text}</p>
      </Reveal>
      <div dir="ltr" className="flex justify-center">
        <PdfSheet shot={PDFS.en} title={copy.output.en} copy={copy} from={{ x: 90, rotate: 0 }} to={{ x: 0, rotate: -4 }} />
        <PdfSheet shot={PDFS.ar} title={copy.output.ar} copy={copy} from={{ x: -90, rotate: 0 }} to={{ x: 0, rotate: 4 }} />
      </div>
    </div>
  );
}

/** One of the two finished PDFs. They fan out from a single pile. */
function PdfSheet({ shot, title, copy, from, to }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={format(copy.enlarge, { title })}
        initial={{ opacity: 0, ...from }}
        whileInView={{ opacity: 1, ...to }}
        whileHover={{ rotate: 0, y: -10, zIndex: 2 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ type: "spring", stiffness: 120, damping: 15 }}
        className={`relative -mx-2 w-1/2 max-w-[19rem] overflow-hidden ${paperClass}`}
      >
        <Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes="(max-width: 640px) 48vw, 304px" className="h-auto w-full" />
      </motion.button>
      <ShotDialog open={open} onClose={() => setOpen(false)} shot={shot} title={title} closeLabel={copy.close} />
    </>
  );
}
