import Image from "next/image";
import Link from "next/link";

import { caseStudyPath } from "@/lib/caseStudies";
import { LOGO_PARTS, LOGO_VIEW_BOX, LOGO_WAVES } from "../munsetLogoPaths";

const wide = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const pageFont = { fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif' };

/**
 * The kind of first website a new engineer builds: a menu, a blue welcome and
 * three cards, in ordinary HTML and CSS. Its links work, since the site's own bar
 * is hidden while it shows. The dark strip below it says it is simple on purpose.
 */
export default function ClassicPage({ ref, copy, lang, onUpgrade, covered, gone }) {
  return (
    <div
      inert={covered}
      style={pageFont}
      className={`absolute inset-0 isolate flex flex-col overflow-clip bg-[#f3f6fb] text-[#1e293b] ${gone ? "invisible" : ""}`}
    >
      <Menu copy={copy} lang={lang} />

      <div className="relative flex min-h-0 flex-1 flex-col">
        {/* The blue band, with a rounded lower edge that the cards overlap. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-20 top-0 overflow-hidden rounded-b-[50%_2.5rem] bg-gradient-to-br from-[#1e3a8a] via-[#1d4ed8] to-[#2f74ee] sm:rounded-b-[50%_4rem] rtl:bg-gradient-to-bl [@media(max-height:599px)]:bottom-0 [@media(max-height:599px)]:rounded-none"
        >
          <span className="absolute -top-24 end-[-6rem] h-72 w-72 rounded-full bg-white/10 sm:h-96 sm:w-96" />
          <span className="absolute -bottom-20 start-[-5rem] h-56 w-56 rounded-full bg-white/[0.07]" />
        </div>

        <div className={`${wide} relative flex min-h-0 flex-1 items-center justify-between gap-10 py-4 text-white`}>
          <Welcome ref={ref} copy={copy} lang={lang} onUpgrade={onUpgrade} />
          <CodeWindow copy={copy} />
        </div>

        <Projects copy={copy} lang={lang} />
      </div>

      <p className="hidden shrink-0 py-4 text-center text-sm text-[#64748b] [@media(min-height:860px)]:block">{copy.rights}</p>
      <Strip copy={copy.strip} onUpgrade={onUpgrade} />
    </div>
  );
}

function Menu({ copy, lang }) {
  const otherLang = lang === "en" ? "ar" : "en";
  // A line grows under each link on hover.
  const itemClass =
    "relative py-1 text-[#334155] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:bg-[#1d4ed8] after:transition-transform after:duration-300 hover:text-[#1d4ed8] hover:after:scale-x-100 focus-visible:outline-[#1d4ed8]";

  return (
    <div className="relative z-10 shrink-0 bg-white shadow-[0_2px_12px_rgb(15_23_42/0.1)]">
      <div className={`${wide} flex h-14 items-center gap-5 text-[15px] font-medium sm:h-16 sm:gap-7`}>
        <p className="me-auto text-lg font-bold text-[#0f172a] sm:text-xl">{copy.name}</p>
        <Link href={`/${lang}`} className={`${itemClass} max-sm:hidden`}>
          {copy.home}
        </Link>
        <Link href={`/${lang}#log-portfolio`} className={itemClass}>
          {copy.projects}
        </Link>
        <Link href={`/${lang}#contact`} className={`${itemClass} max-sm:hidden`}>
          {copy.contact}
        </Link>
        <Link
          href={caseStudyPath(otherLang, "portfolio")}
          lang={otherLang}
          className="rounded-full border border-[#cbd5e1] px-3.5 py-1 text-sm text-[#334155] transition-colors hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-[#1d4ed8]"
        >
          {copy.switch}
        </Link>
      </div>
    </div>
  );
}

function Welcome({ ref, copy, lang, onUpgrade }) {
  return (
    <div className="max-lg:mx-auto max-lg:text-center">
      <p className="text-lg text-white/90 sm:text-xl">
        <span aria-hidden="true" className="classic-wave me-2 inline-block">
          👋
        </span>
        {copy.hello}
      </p>
      <p className="mt-1 text-[2.4rem] font-bold leading-tight sm:text-5xl sm:leading-tight [@media(min-height:760px)]:xl:text-6xl [@media(min-height:760px)]:xl:leading-tight">{copy.name}</p>
      <p className="mt-1 text-lg font-medium text-[#bfdbfe] sm:text-2xl">{copy.role}</p>
      <p className="mt-3 max-w-md text-balance leading-relaxed text-white/90 sm:text-lg [@media(max-height:479px)]:hidden">{copy.intro}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3 max-lg:justify-center [@media(min-height:760px)]:mt-7">
        <span className="relative">
          {/* The only part in the site's own colour: a glow that hints at what the button does. */}
          <span aria-hidden="true" className="absolute -inset-1 animate-pulse rounded-xl shadow-[0_0_0_3px_rgb(var(--accent-cyan-rgb)/0.75),0_0_26px_rgb(var(--accent-cyan-rgb)/0.9)]" />
          <button
            ref={ref}
            type="button"
            onClick={onUpgrade}
            className="relative rounded-lg bg-white px-5 py-2.5 font-bold text-[#1d4ed8] shadow-md transition-all hover:bg-[#eff6ff] hover:shadow-xl focus-visible:outline-white active:scale-95 sm:px-6"
          >
            {copy.button}
          </button>
        </span>
        <Link
          href={`/${lang}#contact`}
          className="rounded-lg border-2 border-white/70 px-5 py-2 font-semibold text-white transition-colors hover:bg-white hover:text-[#1d4ed8] focus-visible:outline-white sm:px-6"
        >
          {copy.contactMe}
        </Link>
      </div>
    </div>
  );
}

/** This page's own code in a small editor, typed up to a blinking cursor. */
function CodeWindow({ copy }) {
  const lines = [
    { tag: "h1", text: copy.name },
    { tag: "p", text: copy.role },
    { tag: "button", text: copy.button },
  ];

  return (
    <div aria-hidden="true" dir="ltr" className="classic-float w-[25rem] shrink-0 overflow-hidden rounded-xl bg-white text-[#334155] shadow-[0_24px_60px_rgb(15_23_42/0.35)] max-lg:hidden xl:w-[28rem]">
      <div className="flex items-end gap-1 border-b border-[#e2e8f0] bg-[#f1f5f9] px-4 pt-2.5 text-xs">
        <span className="me-3 flex gap-1.5 pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
        </span>
        <span className="-mb-px rounded-t-md border border-b-0 border-[#e2e8f0] bg-white px-3 py-1.5 font-semibold">index.html</span>
        <span className="px-3 py-1.5 text-[#64748b]">style.css</span>
      </div>
      <div className="px-5 py-3.5 font-mono text-[15px] leading-[1.8] [@media(min-height:760px)]:py-5 [@media(min-height:760px)]:leading-[2]">
        <p>
          <Tag name="main" />
        </p>
        {lines.map(({ tag, text }) => (
          <p key={tag} className="whitespace-nowrap ps-6">
            <Tag name={tag} />
            <bdi style={pageFont} className="font-semibold text-[#0f172a]">{text}</bdi>
            <Tag name={`/${tag}`} />
          </p>
        ))}
        <p>
          <Tag name="/main" />
          <span className="classic-caret ms-1 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-[#1d4ed8]" />
        </p>
      </div>
    </div>
  );
}

function Tag({ name }) {
  return (
    <span className="text-[#94a3b8]">
      &lt;<span className="text-[#1d4ed8]">{name}</span>&gt;
    </span>
  );
}

function Projects({ copy, lang }) {
  const cardClass = "flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_6px_20px_rgb(15_23_42/0.12)]";
  const pictures = {
    munset: (
      <svg viewBox={LOGO_VIEW_BOX} aria-hidden="true" fill="currentColor" stroke="currentColor" strokeWidth="3" fillRule="evenodd" className="h-[70%] max-w-[70%] text-white transition-transform duration-500 group-hover:scale-110">
        {[...Object.values(LOGO_PARTS), ...LOGO_WAVES].map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    ),
    "car-rental": (
      <Image
        src="/case-studies/car-rental/browse.webp"
        alt=""
        fill
        loading="eager"
        sizes="(max-width: 639px) 46vw, 360px"
        className="object-cover object-[64%_38%] transition-transform duration-500 group-hover:scale-110"
      />
    ),
  };

  return (
    <div className={`${wide} relative shrink-0 pb-5 [@media(max-height:599px)]:hidden`}>
      <p className="mb-3 text-xl font-bold text-white max-lg:text-center sm:text-2xl">{copy.listTitle}</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6">
        {Object.entries(copy.links).map(([slug, link]) => (
          <li key={slug}>
            <Link
              href={caseStudyPath(lang, slug)}
              className={`${cardClass} group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgb(15_23_42/0.22)] focus-visible:outline-[#1d4ed8]`}
            >
              <Picture className={slug === "munset" ? "bg-[#0f2a43]" : "bg-[#e2e8f0]"}>{pictures[slug]}</Picture>
              <CardText name={link.name} text={link.text}>
                <span className="text-sm font-semibold text-[#1d4ed8] max-sm:hidden">
                  {copy.open}{" "}
                  <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1">
                    →
                  </span>
                </span>
              </CardText>
            </Link>
          </li>
        ))}
        <li className="max-sm:hidden">
          <div className={cardClass}>
            <Picture className="bg-gradient-to-br from-[#dbeafe] to-[#93c5fd]">
              <span aria-hidden="true" dir="ltr" className="font-mono text-4xl font-bold text-[#1d4ed8]">
                &lt;/&gt;
              </span>
            </Picture>
            <CardText name={copy.here.name} text={copy.here.text} />
          </div>
        </li>
      </ul>
    </div>
  );
}

function Picture({ className, children }) {
  return <span className={`relative flex h-[clamp(4.5rem,15svh,11rem)] items-center justify-center overflow-hidden ${className}`}>{children}</span>;
}

function CardText({ name, text, children }) {
  return (
    <span className="flex flex-1 flex-wrap content-start items-end justify-between gap-x-3 px-3 py-2.5 sm:px-5 sm:py-3.5">
      <span>
        <span className="block font-bold text-[#0f172a] sm:text-lg sm:leading-snug">{name}</span>
        <span className="block text-sm leading-snug text-[#475569]">{text}</span>
      </span>
      {children}
    </span>
  );
}

/** Tells the visitor that the simple page is deliberate, in the look of the design waiting under it. */
function Strip({ copy, onUpgrade }) {
  return (
    <button
      type="button"
      onClick={onUpgrade}
      className="group relative z-10 shrink-0 border-t-2 border-cyan bg-deep py-3 text-start shadow-[0_-4px_24px_rgb(var(--accent-cyan-rgb)/0.3)] focus-visible:-outline-offset-4 sm:py-4"
    >
      <span className={`${wide} flex items-center justify-between gap-4`}>
        <span className="sm:text-lg">
          <span className="block font-bold leading-snug text-cyan">{copy.title}</span>
          <span className="mt-0.5 block text-pretty text-sm leading-snug text-white/85 sm:text-base">{copy.text}</span>
        </span>
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cyan/50 bg-cyan/10 text-cyan transition-colors group-hover:bg-cyan group-hover:text-[#050a15]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="classic-nudge h-5 w-5">
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </span>
      </span>
    </button>
  );
}
