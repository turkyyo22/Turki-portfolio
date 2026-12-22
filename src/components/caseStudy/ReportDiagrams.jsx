"use client";

import { useState } from "react";
import Image from "next/image";

import Dialog from "@/components/Dialog";
import { DIAGRAMS } from "@/lib/caseStudies/munset";
import { format } from "@/lib/i18n";
import { Reveal } from "./motionKit";

// The first card is tall; the others fill the grid beside it.
const SPANS = {
  activity: "lg:row-span-2",
  deployment: "sm:col-span-2 lg:col-span-1",
};

/** The report's own diagrams, drawn in light on the page and shown in their real colours when opened. */
export default function ReportDiagrams({ copy }) {
  const [openId, setOpenId] = useState(null);
  const open = DIAGRAMS.find((diagram) => diagram.id === openId);

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:auto-rows-[20rem] lg:grid-cols-3">
        {DIAGRAMS.map((diagram, index) => {
          const { title, text } = copy.items[diagram.id];
          return (
            <li key={diagram.id} className={SPANS[diagram.id] ?? ""}>
              <Reveal delay={(index % 3) * 0.08} className="h-full">
                <button
                  type="button"
                  onClick={() => setOpenId(diagram.id)}
                  aria-label={format(copy.open, { title })}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B1322] text-start transition-colors duration-300 hover:border-cyan/50"
                >
                  <span className="relative block h-56 w-full overflow-hidden bg-[#0B1322] transition-colors [mask-image:linear-gradient(#000_72%,transparent)] duration-500 group-hover:bg-white group-focus-visible:bg-white lg:h-auto lg:flex-1">
                    <Image
                      src={diagram.src}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                      className="case-diagram object-cover object-top group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="block border-t border-white/10 p-4">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">{title}</span>
                      {diagram.mine && <span className="rounded border border-cyan/50 bg-cyan/15 px-2 py-0.5 text-[11px] font-semibold text-cyan">{copy.mine}</span>}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{text}</span>
                  </span>
                </button>
              </Reveal>
            </li>
          );
        })}
      </ul>

      <Dialog open={Boolean(open)} onClose={() => setOpenId(null)} labelledBy="diagram-title" className="!w-[min(76rem,calc(100vw-1.5rem))]">
        {open && (
          <div className="flex max-h-[90vh] flex-col">
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h3 id="diagram-title" className="text-lg font-bold text-white">
                  {copy.items[open.id].title}
                </h3>
                <p className="mt-1 text-sm text-muted">{copy.items[open.id].text}</p>
              </div>
              <button type="button" onClick={() => setOpenId(null)} aria-label={copy.close} className="shrink-0 rounded-full bg-white/10 p-2 text-white/80 transition-colors hover:text-cyan">
                <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {/* On a phone the diagram keeps a readable size and scrolls sideways. */}
            <div dir="ltr" className="min-h-0 flex-1 overflow-auto bg-white">
              <Image
                src={open.src}
                alt={copy.items[open.id].title}
                width={open.width}
                height={open.height}
                unoptimized
                className="mx-auto h-auto w-full min-w-[42rem]"
                style={{ maxWidth: open.width }}
              />
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
