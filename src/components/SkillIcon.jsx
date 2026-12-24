import Image from "next/image";

import { skillIcons } from "@/lib/skillIcons";

// Line drawings in the text's colour, for skills that are not a product with a logo.
const DRAWINGS = {
  database: "M4 6.5C4 4.6 7.6 3 12 3s8 1.6 8 3.5-3.6 3.5-8 3.5-8-1.6-8-3.5Zm0 0v11C4 19.4 7.6 21 12 21s8-1.6 8-3.5v-11M4 12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5",
  prompt: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Zm6.5 12.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z",
  api: "M8 5H7a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h1M16 5h1a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-1M9 12h.01M12 12h.01M15 12h.01",
  test: "M9 3h6M10 3v6.5L5 18a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8.5V3M7.5 14.5h9",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
};

/** The logo beside a skill's name (two for a name like "Git & GitHub"). The name says it all, so it is hidden from screen readers. */
export default function SkillIcon({ name, className = "h-5 w-5" }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
      {skillIcons(name).map((icon) =>
        DRAWINGS[icon] ? (
          <svg key={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`text-cyan ${className}`}>
            <path d={DRAWINGS[icon]} />
          </svg>
        ) : (
          <Image key={icon} src={`/skills/${icon}.svg`} alt="" width={20} height={20} className={`object-contain ${className}`} />
        ),
      )}
    </span>
  );
}
