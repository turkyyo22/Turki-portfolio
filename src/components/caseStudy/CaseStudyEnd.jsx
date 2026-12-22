"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { askAssistant } from "@/lib/assistant/events";
import { Reveal, RisingWords, SmallMotion } from "./motionKit";

const linkClass =
  "inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:border-cyan/50 hover:text-cyan active:scale-95";

/** The page's last word: questions for the assistant, and ways back to the portfolio. */
export default function CaseStudyEnd({ copy, lang, slug }) {
  return (
    <section aria-labelledby="case-end-title" className="w-full pb-16 pt-32 text-center md:pt-44">
      <h2 id="case-end-title" className="text-balance text-3xl font-bold leading-tight text-white md:text-5xl">
        <RisingWords text={copy.title} />
      </h2>
      <Reveal delay={0.15} y={14}>
        <p className="mt-4 text-muted md:text-lg">{copy.lead}</p>
      </Reveal>
      <SmallMotion>
        <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
          {copy.questions.map((question, index) => (
            <motion.li
              key={question}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 220, damping: 17, delay: 0.25 + index * 0.1 }}
            >
              <button
                type="button"
                onClick={() => askAssistant(question, { source: "case-study" })}
                className="rounded-full border border-cyan/40 bg-cyan/10 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-cyan hover:text-[#050a15] active:scale-95"
              >
                <span aria-hidden="true" className="me-2">
                  ✦
                </span>
                {question}
              </button>
            </motion.li>
          ))}
        </ul>
      </SmallMotion>
      <Reveal delay={0.2} className="mt-12 flex flex-wrap justify-center gap-3">
        <Link href={`/${lang}#log-${slug}`} className={linkClass}>
          {copy.projects}
        </Link>
        <Link href={`/${lang}/explore?stop=${slug}`} className={linkClass}>
          {copy.explore}
        </Link>
      </Reveal>
    </section>
  );
}
