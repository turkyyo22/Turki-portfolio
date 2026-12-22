"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";

import { COLOURS, LOOK_NUMBERS, PHONES, THEMES, homeShot } from "@/lib/caseStudies/sevenSeconds";
import { LOCALES } from "@/lib/i18n";
import { CountUp, EASE, Reveal, SmallMotion } from "../motionKit";

/** The app's own look: its home page in two languages and two themes, its colours, and its phone screens. */
export default function HomeLook({ copy, lang }) {
  return (
    <>
      <HomePage copy={copy} lang={lang} />
      <Colours copy={copy} />
      <Phones copy={copy} />
      <dl className="mt-20 grid gap-10 md:grid-cols-3">
        {LOOK_NUMBERS.map(({ id, value, unit }, index) => (
          <Reveal key={id} delay={index * 0.1} className="flex flex-col">
            <dt className="order-2 mt-2 text-pretty leading-relaxed text-muted">{copy.numbers[id]}</dt>
            <dd dir="ltr" className="text-5xl font-bold text-white md:text-6xl rtl:text-right">
              <CountUp value={value} />
              {unit && <span className="ms-2 text-2xl text-cyan">{unit}</span>}
            </dd>
          </Reveal>
        ))}
      </dl>
      <Reveal>
        <p className="mt-12 max-w-3xl text-pretty leading-relaxed text-white/90 md:text-lg">{copy.access}</p>
      </Reveal>
    </>
  );
}

function HomePage({ copy, lang }) {
  // The pictures shown so far, newest last: a new one opens over the one before it.
  const [shown, setShown] = useState([{ language: lang, theme: "light" }]);
  const { language, theme } = shown[shown.length - 1];
  const show = (change) => setShown((now) => [now[now.length - 1], { language, theme, ...change }]);
  const key = (look) => `${look.language}-${look.theme}`;

  return (
    <Reveal amount={0.1}>
      <SmallMotion>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Choice label={copy.language} options={LOCALES} names={copy.languages} value={language} onPick={(next) => show({ language: next })} />
          <Choice label={copy.theme} options={THEMES} names={copy.themes} value={theme} onPick={(next) => show({ theme: next })} />
        </div>
        <div className={`relative mt-5 aspect-[16/10] overflow-hidden rounded-2xl border border-white/20 shadow-[0_30px_80px_rgb(0_0_0/0.5)] ${theme === "light" ? "bg-[#f3efe6]" : "bg-[#0f1f1a]"}`}>
          {shown.map((look, index) => (
            <motion.div
              key={key(look)}
              initial={index === 0 ? false : { clipPath: language === "ar" ? "circle(0% at 12% 4%)" : "circle(0% at 78% 4%)" }}
              animate={{ clipPath: "circle(140% at 50% 4%)" }}
              transition={{ duration: 1, ease: EASE }}
              className="absolute inset-0"
            >
              <Image src={homeShot(look.language, look.theme).src} alt={index === shown.length - 1 ? `${copy.shotAlt}: ${copy.languages[look.language]}, ${copy.themes[look.theme]}` : ""} fill sizes="(max-width: 1152px) 94vw, 1088px" className="object-cover" />
            </motion.div>
          ))}
        </div>
      </SmallMotion>
    </Reveal>
  );
}

function Choice({ label, options, names, value, onPick }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="text-sm font-semibold text-muted">{label}</span>
      <span className="flex rounded-full border border-white/15 bg-white/5 p-1">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value} onClick={() => option !== value && onPick(option)} className={`relative rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${option === value ? "text-[#050a15]" : "text-white/75 hover:text-cyan"}`}>
            {option === value && <motion.span layoutId={`look-${label}`} transition={{ type: "spring", stiffness: 420, damping: 32 }} className="absolute inset-0 rounded-full bg-cyan" />}
            <span className="relative">{names[option]}</span>
          </button>
        ))}
      </span>
    </div>
  );
}

function Colours({ copy }) {
  return (
    <SmallMotion>
      <ul aria-label={copy.coloursLabel} className="mt-8 flex overflow-hidden rounded-2xl border border-white/20">
        {COLOURS.map(({ id, hex }, index) => {
          const dark = ["forest", "deep", "ink"].includes(id);
          return (
            <motion.li
              key={id}
              initial={{ y: "100%" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "0px 0px 80px 0px" }}
              transition={{ duration: 0.6, delay: index * 0.07, ease: EASE }}
              style={{ backgroundColor: hex }}
              className={`flex h-28 min-w-0 flex-1 flex-col justify-end p-2 transition-[flex-grow] duration-500 hover:flex-[2.2] sm:p-4 ${dark ? "text-white" : "text-[#1f1f1c]"}`}
            >
              <span className="text-xs font-bold leading-tight sm:text-base">{copy.colours[id]}</span>
              <span dir="ltr" className="hidden font-mono text-xs opacity-80 rtl:text-right sm:block">
                {hex}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </SmallMotion>
  );
}

// How far each phone of the row drifts while the page scrolls past it, in pixels.
const DRIFT = [36, -28, 24, -40];

function Phones({ copy }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <div className="mt-20">
      <Reveal className="max-w-2xl">
        <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.phonesTitle}</h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted md:text-lg">{copy.phonesText}</p>
      </Reveal>
      <ul ref={ref} className="-mx-4 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 py-10 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-0">
        {PHONES.map((phone, index) => (
          <Phone key={phone.id} phone={phone} title={copy.phones[phone.id]} drift={DRIFT[index]} progress={scrollYProgress} />
        ))}
      </ul>
    </div>
  );
}

function Phone({ phone, title, drift, progress }) {
  const y = useTransform(progress, [0, 1], [drift, -drift]);
  return (
    <motion.li style={{ y }} className="w-[62%] max-w-[17rem] shrink-0 snap-center sm:w-[38%] lg:w-auto lg:max-w-none">
      <div className="rounded-[2rem] border-2 border-white/25 bg-black p-2 shadow-[0_24px_60px_rgb(0_0_0/0.55)] transition-transform duration-500 hover:-translate-y-2">
        <Image src={phone.shot.src} alt="" width={phone.shot.width} height={phone.shot.height} sizes="(max-width: 1024px) 62vw, 250px" className="h-auto w-full rounded-[1.5rem]" />
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-white/85">{title}</p>
    </motion.li>
  );
}
