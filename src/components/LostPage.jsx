"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import CoreBot from "@/components/assistant/CoreBot";
import { lookAtCursor } from "@/lib/botLook";
import { directionOf } from "@/lib/i18n";

const digitClass = "bg-gradient-to-b from-white via-cyan to-blue bg-clip-text text-transparent drop-shadow-[0_0_26px_rgb(var(--accent-cyan-rgb)/0.35)]";
const secondaryButton =
  "inline-flex flex-1 items-center justify-center rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95 sm:flex-none";

/**
 * The 404 page in one language. T.A Core's head is the zero of "404": he looks around
 * for the missing page, watches the cursor, and has another remark for every click.
 * Which language shows is decided by <html lang> (see .lost-page in globals.css).
 * `digitFont` is one font for both languages, so the digits line up with his head.
 */
export default function LostPage({ lang, copy, links, digitFont, className = "" }) {
  const [clicks, setClicks] = useState(0);
  const botRef = useRef(null);
  const otherLang = lang === "en" ? "ar" : "en";

  return (
    <div
      lang={lang}
      dir={directionOf(lang)}
      onPointerMove={(event) => lookAtCursor(botRef.current, event)}
      className={`lost-page relative flex min-h-dvh flex-col overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-96 w-[42rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue/20 blur-[150px]" />

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-5 sm:px-8">
        <Link href={`/${lang}`} aria-label={`T.A: ${copy.home}`} className="text-lg font-bold tracking-wider text-white transition-colors hover:text-cyan">
          T.A
        </Link>
        <Link
          href={`/${otherLang}`}
          hrefLang={otherLang}
          lang={otherLang}
          title={links.switchLanguage}
          className="rounded-lg border border-cyan/50 bg-glass px-3 py-1.5 font-label text-sm text-cyan transition-colors hover:bg-cyan/15"
        >
          {lang === "en" ? "عربي" : "English"}
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <div className="relative w-full max-w-sm rounded-2xl border border-cyan/35 bg-[#0B1322] px-5 py-3 shadow-[0_0_30px_rgb(var(--accent-cyan-rgb)/0.14)]">
          <p role="status" className="grid min-h-[3.25rem] place-items-center text-balance font-semibold leading-relaxed text-white">
            <span key={clicks} className={clicks > 0 ? "lost-remark" : ""}>
              <span className="sr-only">{copy.says} </span>
              {copy.remarks[clicks % copy.remarks.length]}
            </span>
          </p>
          <span aria-hidden="true" className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-cyan/35 bg-[#0B1322]" />
        </div>

        <div className={`${digitFont} mt-3 flex items-center justify-center text-[clamp(8rem,min(34vw,38vh),17rem)] font-bold leading-none`}>
          <span aria-hidden="true" className={digitClass}>
            4
          </span>
          <button
            ref={botRef}
            type="button"
            onClick={() => setClicks(clicks + 1)}
            aria-label={copy.poke}
            title={copy.poke}
            style={{ "--bot-look-x": "var(--look-x, var(--search-x, 0))", "--bot-look-y": "var(--look-y, 0)" }}
            className="lost-search touch-manipulation select-none rounded-[0.2em] transition-transform duration-200 hover:scale-105 active:scale-90"
          >
            <CoreBot size="0.92em" floating />
          </button>
          <span aria-hidden="true" className={`lost-flicker ${digitClass}`}>
            4
          </span>
        </div>

        <h1 className="mt-4 text-balance text-3xl font-bold text-white sm:text-5xl sm:leading-tight">{copy.title}</h1>
        <p className="mt-3 text-pretty text-base leading-relaxed text-muted sm:text-lg">{copy.text}</p>

        <nav aria-label={copy.linksLabel} className="mt-8 flex w-full max-w-xs flex-wrap justify-center gap-3 sm:max-w-none">
          <Link
            href={`/${lang}`}
            className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_24px_rgb(var(--accent-cyan-rgb)/0.35)] transition-all hover:brightness-110 hover:shadow-[0_0_32px_rgb(var(--accent-cyan-rgb)/0.55)] active:scale-95 sm:w-auto"
          >
            {copy.home}
          </Link>
          <Link href={`/${lang}#logs`} className={secondaryButton}>
            {links.projects}
          </Link>
          <Link href={`/${lang}/explore`} className={secondaryButton}>
            {links.explore}
          </Link>
        </nav>
      </main>
    </div>
  );
}
