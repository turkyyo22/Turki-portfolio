"use client";

import { useId, useState } from "react";
import Image from "next/image";

import Dialog from "@/components/Dialog";
import { format } from "@/lib/i18n";

/** The three dots at the top of a small browser frame. The frame is a `group`: they light up when it is hovered. */
export function FrameBar() {
  return (
    <span aria-hidden="true" dir="ltr" className="flex h-7 items-center gap-1.5 border-b border-white/10 px-3">
      {[0, 1, 2].map((dot) => (
        <span key={dot} className="h-2 w-2 rounded-full bg-white/25 transition-colors duration-300 group-hover:bg-cyan" />
      ))}
    </span>
  );
}

/** A screenshot of the site in a small browser frame. Pressing it opens the whole picture. */
export default function Shot({ shot, title, copy, className = "aspect-[5/3]", sizes = "(max-width: 1024px) 90vw, 480px" }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={format(copy.enlarge, { title })}
        className="group block w-full overflow-hidden rounded-xl border border-white/15 bg-[#0B1322] text-start shadow-[0_18px_40px_rgb(0_0_0/0.45)] transition-colors duration-300 hover:border-cyan/60"
      >
        <FrameBar />
        <span className={`relative block overflow-hidden ${className}`}>
          <Image src={shot.src} alt="" fill sizes={sizes} className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        </span>
      </button>

      <ShotDialog open={open} onClose={() => setOpen(false)} shot={shot} title={title} closeLabel={copy.close} />
    </>
  );
}

/** The whole picture, under its title. */
export function ShotDialog({ open, onClose, shot, title, closeLabel }) {
  const titleId = useId();

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} className="!w-[min(64rem,calc(100vw-1.5rem))]">
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <h3 id={titleId} className="text-lg font-bold text-white">
            {title}
          </h3>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="shrink-0 rounded-full bg-white/10 p-2 text-white/80 transition-colors hover:text-cyan">
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-[#0B1322]">
          <Image src={shot.src} alt={title} width={shot.width} height={shot.height} unoptimized className="mx-auto h-auto w-full" style={{ maxWidth: Math.min(shot.width, shot.height > shot.width ? 620 : 1400) }} />
        </div>
      </div>
    </Dialog>
  );
}
