import "server-only";

import { caseStudyPath } from "@/lib/caseStudies";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n";

const texts = {
  munset: {
    en: () => import("../../../dictionaries/case-studies/munset.en.json"),
    ar: () => import("../../../dictionaries/case-studies/munset.ar.json"),
  },
  "car-rental": {
    en: () => import("../../../dictionaries/case-studies/car-rental.en.json"),
    ar: () => import("../../../dictionaries/case-studies/car-rental.ar.json"),
  },
  portfolio: {
    en: () => import("../../../dictionaries/case-studies/portfolio.en.json"),
    ar: () => import("../../../dictionaries/case-studies/portfolio.ar.json"),
  },
  "cv-builder": {
    en: () => import("../../../dictionaries/case-studies/cv-builder.en.json"),
    ar: () => import("../../../dictionaries/case-studies/cv-builder.ar.json"),
  },
  "ta-core": {
    en: () => import("../../../dictionaries/case-studies/ta-core.en.json"),
    ar: () => import("../../../dictionaries/case-studies/ta-core.ar.json"),
  },
};

/** A case study's text in one language. */
export async function getCaseStudyCopy(slug, lang) {
  const load = texts[slug][lang] ?? texts[slug][DEFAULT_LOCALE];
  return (await load()).default;
}

/** The title, description and language links of a case-study page. */
export async function caseStudyMetadata(lang, slug) {
  const { title, description } = (await getCaseStudyCopy(slug, lang)).meta;
  const url = caseStudyPath(lang, slug);
  const languages = Object.fromEntries(LOCALES.map((locale) => [locale, caseStudyPath(locale, slug)]));
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...languages, "x-default": caseStudyPath(DEFAULT_LOCALE, slug) } },
    openGraph: {
      type: "article",
      url,
      siteName: "Turki Aloufi",
      title,
      description,
      locale: lang === "ar" ? "ar_SA" : "en_US",
      alternateLocale: lang === "ar" ? ["en_US"] : ["ar_SA"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
