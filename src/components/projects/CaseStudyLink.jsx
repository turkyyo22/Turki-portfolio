import Link from "next/link";

import { caseStudyPath } from "@/lib/caseStudies";

/** Opens a project's case-study page. */
export default function CaseStudyLink({ lang, slug, label }) {
  return (
    <Link
      href={caseStudyPath(lang, slug)}
      className="group/case inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-br from-cyan to-blue px-3.5 py-2 text-xs font-bold text-[#050a15] transition-all hover:brightness-110 active:scale-95"
    >
      {label}
      <span aria-hidden="true" className="transition-transform duration-200 group-hover/case:translate-x-0.5 rtl:rotate-180 rtl:group-hover/case:-translate-x-0.5">
        →
      </span>
    </Link>
  );
}
