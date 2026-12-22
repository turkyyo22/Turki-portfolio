"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useScroll } from "framer-motion";

import { VERSIONS, versionShot } from "@/lib/caseStudies/portfolio";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "../motionKit";
import { FrameBar, ShotDialog } from "../Shot";
import { MAKER_FILL } from "./makers";

const LARGEST = VERSIONS[VERSIONS.length - 1];

/** The site's five versions: a window that stays in place and changes as their stories scroll past it. */
export default function VersionStory({ copy, lang }) {
  const listRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });
  const version = VERSIONS[current];

  return (
    <div className="lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-14">
      {/* On a phone the stories pass under the window, so it needs a solid back. */}
      <div className="sticky top-[4.5rem] z-10 -mx-4 bg-deep px-4 pb-4 pt-3 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-8 after:bg-gradient-to-b after:from-deep after:to-transparent sm:-mx-8 sm:px-8 lg:top-28 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:after:hidden">
        <SmallMotion>
          <VersionWindow copy={copy} lang={lang} current={current} />
          <dl className="mt-4 grid grid-cols-2 gap-5 lg:mt-6">
            <Measure label={copy.lines} value={version.lines} most={LARGEST.lines} />
            <Measure label={copy.tests} value={version.tests} most={LARGEST.tests} />
          </dl>
        </SmallMotion>
      </div>

      <ol ref={listRef} className="relative">
        <li aria-hidden="true" className="absolute inset-y-0 start-0 w-px list-none bg-white/10">
          <motion.span style={{ scaleY: scrollYProgress }} className="block h-full w-full origin-top bg-cyan" />
        </li>
        {VERSIONS.map((item, index) => (
          <motion.li
            key={item.id}
            // The story crossing this line (lower on a phone, where the window covers the top) is the current one.
            onViewportEnter={() => setCurrent(index)}
            viewport={{ margin: "-64% 0px -35% 0px", amount: "some" }}
            className="relative flex min-h-[24rem] items-center py-10 ps-9 lg:min-h-[80vh] lg:ps-12"
          >
            <CommitDots count={item.commits} maker={item.maker} />
            <VersionText item={item} text={copy.items[item.id]} copy={copy} active={index === current} />
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function VersionText({ item, text, copy, active }) {
  return (
    <div className={`transition-opacity duration-500 ${active ? "opacity-100" : "opacity-40"}`}>
      <p className="text-sm font-semibold text-cyan">{text.date}</p>
      <h3 className="mt-2 text-balance text-2xl font-bold leading-snug text-white md:text-3xl md:leading-snug">{text.title}</h3>
      <p className="mt-3 text-pretty leading-relaxed text-muted md:text-lg">{text.text}</p>
      {text.missing && <p className="mt-3 border-s-2 border-amber-400/70 ps-3 text-sm leading-relaxed text-amber-100/85">{text.missing}</p>}
      <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-2 font-bold text-white">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${MAKER_FILL[item.maker]}`} />
          {copy.makers[item.maker]}
        </span>
        <bdi className="text-muted">{format(copy.commits, { count: item.commits })}</bdi>
      </p>
    </div>
  );
}

/** One dot on the line for each commit of a version, in its maker's colour. */
function CommitDots({ count, maker }) {
  return (
    <SmallMotion>
      <motion.span aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ amount: 0.35, once: true }} transition={{ staggerChildren: 0.05 }} className="absolute inset-y-8 start-0 flex w-px flex-col items-center justify-around">
        {Array.from({ length: count }, (_, index) => (
          <motion.span
            key={index}
            variants={{ hidden: { scale: 0 }, shown: { scale: 1, transition: { type: "spring", stiffness: 420, damping: 16 } } }}
            className={`h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-deep ${MAKER_FILL[maker]}`}
          />
        ))}
      </motion.span>
    </SmallMotion>
  );
}

function VersionWindow({ copy, lang, current }) {
  const [open, setOpen] = useState(false);
  const { id } = VERSIONS[current];
  const { title } = copy.items[id];
  // A newer version is drawn over the older ones, from the side where reading ends.
  const covered = lang === "ar" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={format(copy.enlarge, { title })}
        className="group block w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0B1322] shadow-[0_24px_70px_rgb(var(--accent-cyan-rgb)/0.14)] transition-colors duration-300 hover:border-cyan/60"
      >
        <FrameBar />
        <span className="relative block aspect-[16/10] overflow-hidden">
          {VERSIONS.map((version, index) => (
            <motion.span
              key={version.id}
              initial={false}
              animate={{ clipPath: index <= current ? "inset(0% 0% 0% 0%)" : covered }}
              transition={{ duration: 0.9, ease: EASE }}
              className="absolute inset-0"
            >
              <Image src={versionShot(version.id, lang).src} alt="" fill sizes="(max-width: 1024px) 92vw, 620px" className="object-cover" />
            </motion.span>
          ))}
          {/* The bright edge of the picture being drawn. */}
          <motion.span
            key={current}
            aria-hidden="true"
            initial={{ insetInlineStart: "100%", opacity: 1 }}
            animate={{ insetInlineStart: "0%", opacity: 0 }}
            transition={{ duration: 0.9, ease: EASE, opacity: { duration: 0.3, delay: 0.6 } }}
            className="absolute inset-y-0 w-0.5 bg-cyan shadow-[0_0_24px_6px_rgb(var(--accent-cyan-rgb)/0.6)]"
          />
        </span>
      </button>
      <ShotDialog open={open} onClose={() => setOpen(false)} shot={versionShot(id, lang)} title={title} closeLabel={copy.close} />
    </>
  );
}

/** A number that rolls to its new value, over a bar that grows with it. */
function Measure({ label, value, most }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <dt className="text-xs text-muted sm:text-sm">{label}</dt>
        <dd className="text-lg font-bold tabular-nums text-white sm:text-2xl">
          <RollingNumber value={value} />
        </dd>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
        <motion.div initial={false} animate={{ width: `${(value / most) * 100}%` }} transition={{ duration: 0.9, ease: EASE }} className="h-full rounded-full bg-cyan" />
      </div>
    </div>
  );
}

const plain = (number) => Math.round(number).toLocaleString("en-US");

function RollingNumber({ value }) {
  const ref = useRef(null);
  const shown = useRef(value);
  const [first] = useState(value);

  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (number) => {
        shown.current = number;
        ref.current.textContent = plain(number);
      },
    });
    return () => controls.stop();
  }, [value]);

  return (
    <bdi ref={ref} dir="ltr">
      {plain(first)}
    </bdi>
  );
}
