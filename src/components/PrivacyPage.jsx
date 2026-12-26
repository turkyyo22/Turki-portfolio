import Link from "next/link";

import AccentPicker from "@/components/AccentPicker";
import CoreBot from "@/components/assistant/CoreBot";
import { Reveal } from "@/components/caseStudy/motionKit";

const ICONS = {
  message: "M3 8l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z",
  chat: "M8 10h8M8 14h5M5 4h14a2 2 0 012 2v10a2 2 0 01-2 2h-6l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z",
  device: "M9 21h6M12 17v4M5 3h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z",
  visit: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
};

function Icon({ path, className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}

/** The bar on top: back to the site, the colour picker and the other language. */
function PrivacyBar({ lang, copy, accentDict }) {
  const otherLang = lang === "en" ? "ar" : "en";
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5 sm:px-8">
      <Link href={`/${lang}`} className="inline-flex items-center gap-2 rounded-lg py-1.5 text-sm font-bold text-white/85 transition-colors hover:text-cyan">
        <span aria-hidden="true" className="ltr:rotate-180">
          →
        </span>
        {copy.back}
      </Link>
      <div className="flex items-center gap-2">
        <AccentPicker dict={accentDict} />
        <Link
          href={`/${otherLang}/privacy`}
          hrefLang={otherLang}
          lang={otherLang}
          title={copy.switchLanguage}
          className="rounded-lg border border-cyan/50 bg-glass px-3 py-1.5 font-label text-sm text-cyan transition-colors hover:bg-cyan/15"
        >
          {lang === "en" ? "عربي" : "English"}
        </Link>
      </div>
    </header>
  );
}

/** What the site keeps about a visitor, where it goes and how long it stays, one card for each kind of data. */
export default function PrivacyPage({ lang, copy, accentDict }) {
  return (
    <>
      <PrivacyBar lang={lang} copy={copy} accentDict={accentDict} />

      <main id="main" tabIndex={-1} className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-10 pt-12 outline-none sm:px-8 sm:pt-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="mb-3 font-label text-xs font-medium uppercase tracking-[0.14em] text-cyan rtl:text-sm rtl:tracking-normal">{copy.eyebrow}</p>
            <h1 className="text-balance text-3xl font-bold leading-tight text-white sm:text-5xl sm:leading-[1.15]">{copy.title}</h1>
            <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted sm:text-lg">{copy.lead}</p>
          </div>
          <div className="flex items-center gap-4 md:w-72 md:flex-col md:text-center">
            <p className="order-2 flex-1 rounded-2xl border border-cyan/35 bg-[#0B1322] px-5 py-3 text-sm font-semibold leading-relaxed text-white shadow-[0_0_30px_rgb(var(--accent-cyan-rgb)/0.14)] md:order-1">
              <span className="sr-only">{copy.says} </span>
              {copy.remark}
            </p>
            <span className="order-1 shrink-0 md:order-2">
              <CoreBot size={84} floating />
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {Object.entries(copy.items).map(([id, item], index) => (
            <Reveal key={id} delay={(index % 2) * 0.08} className="h-full">
              <section aria-labelledby={`privacy-${id}`} className="flex h-full flex-col rounded-2xl border border-white/10 bg-glass p-5 transition-colors duration-300 hover:border-cyan/40 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan">
                    <Icon path={ICONS[id]} className="h-6 w-6" />
                  </span>
                  <h2 id={`privacy-${id}`} className="text-lg font-bold text-white sm:text-xl">
                    {item.title}
                  </h2>
                </div>
                <p className="mt-4 leading-relaxed text-white/80">{item.text}</p>
                <dl className="mt-auto space-y-3 pt-5 text-sm leading-relaxed">
                  {[
                    [copy.whereLabel, item.where],
                    [copy.keepLabel, item.keep],
                  ].map(([label, value]) => (
                    <div key={label} className="border-t border-white/10 pt-3">
                      <dt className="font-semibold text-cyan">{label}</dt>
                      <dd className="mt-0.5 text-white/80">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-5 grid gap-6 rounded-2xl border border-cyan/30 bg-cyan/[0.06] p-5 sm:p-7 md:grid-cols-2 md:gap-10">
          <section aria-labelledby="privacy-never">
            <h2 id="privacy-never" className="text-lg font-bold text-white">
              {copy.neverTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-white/80">
              {copy.never.map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Icon path="M5 12.5l4.5 4.5L19 7.5" className="h-5 w-5 shrink-0 text-cyan" />
                  {line}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="privacy-ask">
            <h2 id="privacy-ask" className="text-lg font-bold text-white">
              {copy.askTitle}
            </h2>
            <p className="mt-3 leading-relaxed text-white/80">{copy.askText}</p>
            <Link
              href={`/${lang}#contact`}
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-gradient-to-br from-cyan to-blue px-6 py-3 text-sm font-bold text-[#050a15] shadow-[0_0_24px_rgb(var(--accent-cyan-rgb)/0.35)] transition-all hover:brightness-110 active:scale-95"
            >
              {copy.askCta}
            </Link>
          </section>
        </Reveal>
        <p className="mt-6 text-sm text-muted">{copy.updated}</p>
      </main>
    </>
  );
}
