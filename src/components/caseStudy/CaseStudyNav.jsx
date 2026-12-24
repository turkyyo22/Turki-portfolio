"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";

import AccentPicker from "@/components/AccentPicker";
import { scrollToId } from "@/lib/smoothScroll";
import { SmallMotion } from "./motionKit";

/**
 * The case study's bar: back to the projects, its sections, and how far you have read.
 * The sections are the ones named in `copy.sections`, in that order, by their ids on the page.
 */
export default function CaseStudyNav({ lang, slug, copy, accentDict }) {
  const [active, setActive] = useState(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  const otherLang = lang === "en" ? "ar" : "en";
  const { sections } = copy;

  // The section crossing the middle of the screen is the current one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? null : current));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const id of Object.keys(sections)) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label={copy.label} className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="relative mx-auto max-w-7xl rounded-2xl border border-white/10 bg-[#050A15]/80 shadow-[0_0_30px_rgb(var(--accent-cyan-rgb)/0.08)] backdrop-blur-xl">
        <div className="flex items-center gap-2 px-2 py-2.5 sm:gap-3 sm:px-4">
          <Link
            href={`/${lang}#log-${slug}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold text-white/85 transition-colors hover:bg-cyan/15 hover:text-cyan"
          >
            <span aria-hidden="true" className="ltr:rotate-180">
              →
            </span>
            {copy.back}
          </Link>

          <SmallMotion>
            <ul className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
              {Object.entries(sections).map(([id, name]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => scrollToId(id)}
                    aria-current={active === id ? "true" : undefined}
                    className={`relative rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${active === id ? "text-white" : "text-white/60 hover:text-cyan"}`}
                  >
                    {active === id && (
                      <motion.span
                        layoutId="case-nav-pill"
                        className="absolute inset-0 rounded-lg border border-cyan/40 bg-cyan/15"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </SmallMotion>
          <p aria-hidden="true" className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-white/70 lg:hidden">
            {active ? sections[active] : ""}
          </p>

          <AccentPicker dict={accentDict} />
          <Link
            href={`/${otherLang}/projects/${slug}`}
            hrefLang={otherLang}
            lang={otherLang}
            title={copy.switchLanguage}
            className="shrink-0 whitespace-nowrap rounded-lg border border-cyan/50 bg-glass px-2 py-1.5 font-label text-xs text-cyan transition-all duration-200 hover:bg-cyan/15 sm:px-3 sm:text-sm"
          >
            {lang === "en" ? "عربي" : "English"}
          </Link>
        </div>
        <motion.span
          aria-hidden="true"
          style={{ scaleX: progress }}
          className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-cyan to-blue ltr:origin-left rtl:origin-right rtl:bg-gradient-to-l"
        />
      </div>
    </nav>
  );
}
