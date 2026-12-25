"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";

import { PHOTOS } from "@/lib/caseStudies/taCore";
import { SmallMotion } from "../motionKit";
import AlbumPicture from "./AlbumPicture";
import { TaScene } from "./TaStage";
import { useMiddle } from "./useMiddle";

// How each photo hangs when nothing moves, in degrees.
const TILTS = [-2.2, 1.6, -1.2, 2.1, -1.5];
const HANDS = { birth: "hide", brain: "open", face: "stop", city: "point", today: "cheer" };
const WIDE = "(min-width: 1024px)";
const REMARK_MS = 4600;
const REST = { mood: "proud", hands: "point", act: "nod" };

/**
 * His photo album, pegged on a line. The photos swing when the page moves, and T.A
 * comments on the one being looked at. On wide screens, where all of them are in view,
 * he first goes through them by himself.
 */
export default function Album({ copy, lang }) {
  const isRtl = lang === "ar";
  const listRef = useRef(null);
  const quoteRef = useRef(null);
  const [pointed, setPointed] = useState(null);
  const [tour, setTour] = useState(0); // how many photos he has shown on his own
  const [wide, setWide] = useState(false);
  const listSeen = useInView(listRef, { margin: "-30% 0px -30% 0px" });
  // On phones the row slides sideways, and the photo in the middle is the one in view.
  const middle = useMiddle(listRef, true);
  const quoteSeen = useInView(quoteRef, { margin: "-45% 0px -35% 0px" });

  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const touring = wide && listSeen && !pointed && !quoteSeen && tour <= PHOTOS.length;
  useEffect(() => {
    if (!touring) return undefined;
    const next = window.setTimeout(() => setTour(tour + 1), REMARK_MS);
    return () => window.clearTimeout(next);
  }, [touring, tour]);

  const shownByHim = wide ? (touring ? PHOTOS[tour - 1]?.id : null) : middle;
  const id = pointed ?? shownByHim ?? null;
  const photo = PHOTOS.find((entry) => entry.id === id);
  const line = photo ? copy.photos[id].line : quoteSeen ? copy.quote.line : copy.line;
  const base = photo ? { mood: photo.mood, hands: HANDS[id], act: photo.mood === "dizzy" ? "sway" : "bob", busy: touring } : quoteSeen ? { mood: "shy", hands: "hide", act: "nod" } : REST;

  // The line sways with the speed of the scroll, then settles.
  const { scrollY } = useScroll();
  const wind = useSpring(useTransform(useVelocity(scrollY), [-3000, 3000], [7, -7]), { stiffness: 70, damping: 6 });

  return (
    <TaScene id="album" line={line} base={base} isRtl={isRtl} look={() => (id ? listRef.current?.querySelector(`[data-middle="${id}"]`) : null)}>
      <SmallMotion>
        <p className="mb-6 text-sm text-muted">{copy.hint}</p>
        <ol
          ref={listRef}
          aria-label={copy.listLabel}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[9vw] pb-6 pt-8 [scrollbar-width:none] max-lg:-mx-4 sm:max-lg:-mx-8 lg:grid lg:snap-none lg:grid-cols-6 lg:gap-x-6 lg:gap-y-14 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {PHOTOS.map((entry, index) => (
            <Photo key={entry.id} id={entry.id} copy={copy.photos[entry.id]} lang={lang} index={index} wind={wind} lit={id === entry.id} onPoint={setPointed} />
          ))}
        </ol>

        <blockquote ref={quoteRef} className="mt-12 border-s-4 border-tape ps-6 lg:mt-16">
          <p className="max-w-2xl text-pretty text-xl font-bold leading-relaxed text-white md:text-2xl md:leading-relaxed">{isRtl ? `«${copy.quote.text}»` : `“${copy.quote.text}”`}</p>
          <footer className="mt-3 text-sm font-semibold text-tape">{copy.quote.by}</footer>
        </blockquote>
      </SmallMotion>
    </TaScene>
  );
}

function Photo({ id, copy, lang, index, wind, lit, onPoint }) {
  const rotate = useTransform(wind, (push) => TILTS[index] + push * (1 + (index % 3) * 0.25));
  // Three photos on the first line, two larger ones on the second.
  const place = index < 3 ? "lg:col-span-2" : "lg:col-span-3";

  return (
    <li data-middle={id} className={`relative w-[74vw] max-w-[19rem] shrink-0 snap-center lg:w-auto lg:max-w-none ${place}`}>
      {/* The line the photo hangs from. */}
      <span aria-hidden="true" className="absolute -inset-x-3 -top-3 h-px bg-gradient-to-r from-white/25 via-white/40 to-white/25" />
      <motion.div style={{ rotate, transformOrigin: "50% -12px" }}>
        <span aria-hidden="true" className="absolute -top-6 left-1/2 z-10 h-9 w-3 -translate-x-1/2 rounded-sm bg-gradient-to-b from-tape to-[#b98f1f] shadow-md" />
        <motion.button
          type="button"
          aria-pressed={lit}
          onPointerEnter={(event) => event.pointerType === "mouse" && onPoint(id)}
          onPointerLeave={(event) => event.pointerType === "mouse" && onPoint(null)}
          onFocus={() => onPoint(id)}
          onBlur={() => onPoint(null)}
          onClick={() => onPoint(id)}
          animate={lit ? { rotate: [0, -3, 2.4, -1.2, 0], scale: 1.03 } : { rotate: 0, scale: 1 }}
          transition={{ duration: 0.8, scale: { type: "spring", stiffness: 260, damping: 18 } }}
          style={{ transformOrigin: "50% 0%" }}
          className={`block w-full rounded-lg border bg-[#1a2233] p-3 pb-4 text-start shadow-[0_18px_40px_rgb(0_0_0/0.5)] transition-colors duration-300 ${lit ? "border-cyan" : "border-white/10"}`}
        >
          <span className="relative block aspect-[4/3] overflow-hidden rounded">
            <AlbumPicture id={id} lang={lang} />
          </span>
          <span className="mt-3 block font-label text-xs font-medium text-cyan">{copy.date}</span>
          <span className="mt-1 block text-lg font-bold text-white">{copy.title}</span>
          <span className="mt-1.5 block text-pretty text-sm leading-relaxed text-white/70">{copy.text}</span>
        </motion.button>
      </motion.div>
    </li>
  );
}
