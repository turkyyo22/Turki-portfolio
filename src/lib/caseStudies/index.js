import { safeUrl } from "@/lib/content/normalize";

// Which projects have a full case-study page, by the project's slug.
// The page itself lives in src/app/[lang]/projects/<slug>/page.js.
export const CASE_STUDIES = ["munset", "car-rental", "portfolio", "cv-builder", "ta-core"];

export const hasCaseStudy = (slug) => CASE_STUDIES.includes(slug);

export const caseStudyPath = (lang, slug) => `/${lang}/projects/${slug}`;

/** The cover of a project whose post has no picture of its own. One added in the dashboard is used instead. */
const COVERS = { "cv-builder": "/case-studies/cv-builder/cover.webp" };

export const withCover = (post) => (post.imageUrl || !COVERS[post.slug] ? post : { ...post, imageUrl: COVERS[post.slug] });

/** The picture the site shows for a log as it is stored in the database. */
export const coverOf = (log) => withCover({ slug: log.slug, imageUrl: safeUrl(log.imageUrl) }).imageUrl;

/** Pairs a project card's cover with its case study's hero, so one morphs into the other. */
export const caseStudyTransition = (slug) => `case-study-${slug}`;
