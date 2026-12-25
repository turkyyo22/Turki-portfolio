import Image from "next/image";

import CoreBot from "@/components/assistant/CoreBot";
import { versionShot } from "@/lib/caseStudies/portfolio";

/** The very icon the first version had. */
const CHAT_ICON =
  "M4.8 21.6A6.7 6.7 0 0 0 6 21.75a6.72 6.72 0 0 0 3.58-1.03c.78.18 1.59.28 2.42.28 5.32 0 9.75-3.97 9.75-9S17.32 3 12 3s-9.75 3.97-9.75 9c0 2.41 1.03 4.59 2.67 6.19.23.23.33.43.33.58a5 5 0 0 1-.92 1.78.75.75 0 0 0 .47 1.07Z";

const DOTS = [8.2, 12, 15.8];

function FirstIcon({ className = "", bandage = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`text-cyan drop-shadow-[0_0_14px_rgb(var(--accent-cyan-rgb)/0.55)] ${className}`}>
      <path d={CHAT_ICON} fill="currentColor" />
      {!bandage && DOTS.map((x) => <circle key={x} cx={x} cy="12" r="1.15" fill="#050a15" />)}
      {bandage && (
        <g transform="rotate(-18 12 11)">
          <rect x="3" y="8.6" width="18" height="4.6" rx="2.3" fill="#e9d9c3" />
          <rect x="9.6" y="8.6" width="4.8" height="4.6" fill="#cdb797" />
          {[10.8, 12, 13.2].map((x) => (
            <circle key={x} cx={x} cy="10.9" r="0.35" fill="#8f7a5b" />
          ))}
        </g>
      )}
    </svg>
  );
}

function Birth() {
  return (
    <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_45%,rgb(var(--accent-cyan-rgb)/0.2),transparent_62%)]">
      <span className="grid h-24 w-24 place-items-center rounded-full border border-cyan/50 bg-[#0b1322] shadow-[0_0_30px_rgb(var(--accent-cyan-rgb)/0.3)]">
        <FirstIcon className="h-12 w-12" />
      </span>
      <span dir="ltr" className="absolute bottom-3 end-3 rounded border border-cyan/30 px-1.5 font-mono text-[11px] text-cyan">
        v1.0
      </span>
    </div>
  );
}

function BrainSwap() {
  return (
    <div dir="ltr" className="relative flex h-full items-center justify-center gap-3 bg-[#0c1526]">
      <span aria-hidden="true" className="absolute inset-x-6 bottom-9 h-2 rounded-full bg-white/10" />
      <Chip name="2.0" />
      <FirstIcon bandage className="relative h-20 w-20" />
      <Chip name="2.5" lit />
    </div>
  );
}

function Chip({ name, lit = false }) {
  return (
    <span className={`grid h-12 w-12 place-items-center rounded-lg border-2 border-dashed font-mono text-sm font-bold ${lit ? "border-cyan bg-cyan/15 text-white" : "rotate-12 border-white/25 text-white/45"}`}>{name}</span>
  );
}

function Face() {
  return (
    <div className="relative grid h-full place-items-center overflow-hidden bg-[#0b1322]">
      {/* The glowing ball he was that morning, trying to leave the picture. */}
      <span className="absolute -end-5 bottom-4 h-20 w-20 rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--accent-glow),var(--accent-blue)_55%,transparent_72%)] opacity-40 blur-[1px]" />
      <CoreBot size={118} />
    </div>
  );
}

function Today() {
  return (
    <div className="relative grid h-full place-items-center overflow-hidden bg-[#0d1020]">
      {[-24, 24].map((turn) => (
        <span key={turn} style={{ rotate: `${turn}deg` }} className="absolute -top-6 h-52 w-16 origin-top bg-gradient-to-b from-tape/40 to-transparent [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
      ))}
      <span className="absolute bottom-0 h-12 w-40 bg-[#a3213d] [clip-path:polygon(32%_0,68%_0,100%_100%,0_100%)]" />
      <CoreBot size={108} className="relative -mt-3" />
    </div>
  );
}

function City({ lang }) {
  return <Image src={versionShot("city", lang).src} alt="" fill sizes="(max-width: 1024px) 80vw, 300px" className="object-cover" />;
}

const PICTURES = { birth: Birth, brain: BrainSwap, face: Face, city: City, today: Today };

/** What is in one photo of the album. Drawn, except the city, which is a real screenshot. */
export default function AlbumPicture({ id, lang }) {
  const Picture = PICTURES[id];
  return <Picture lang={lang} />;
}
