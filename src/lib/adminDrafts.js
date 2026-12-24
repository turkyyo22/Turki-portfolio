// The dashboard's forms: turning stored documents into drafts, checking them,
// and turning them back into what is saved. Pure functions, no Firebase.
import { exploreIsEmpty, localizePost, normalizeExplore, normalizePost, normalizeTags, safeUrl } from "@/lib/content/normalize";
import { assignPlaces } from "@/lib/explore/city";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NO_TEXT = { title: "", description: "", content: "" };

const cleanSlug = (value) => value.trim().toLowerCase();
export const today = () => new Date().toISOString().split("T")[0];
export const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Firestore timestamps arrive as objects in the dashboard, but as text on the public site.
function isoTime(value) {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : value?.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : "";
}

/** A readable date in the dashboard's language. Takes "2026-12-01", an ISO time or a Firestore timestamp. */
export function formatDay(value, lang, { time = false } = {}) {
  const iso = isoTime(value);
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso);
  if (!iso || Number.isNaN(date.getTime())) return iso;
  const locale = lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB";
  const day = { day: "numeric", month: lang === "ar" ? "long" : "short", year: "numeric" };
  return new Intl.DateTimeFormat(locale, { ...day, ...(time && { hour: "numeric", minute: "2-digit" }) }).format(date);
}

const trimTexts = (texts = {}) => Object.fromEntries(Object.entries(texts).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]));

// --- Logs --------------------------------------------------------------------

/** The editor's copy of a log, or an empty one for a new log. */
export function logDraft(log) {
  return {
    date: log?.date || today(),
    isExpandable: log ? Boolean(log.isExpandable) : true,
    image: null, // a newly chosen file
    imageUrl: log?.imageUrl || "", // the picture it already has
    slug: log?.slug || "",
    tagsStr: normalizeTags(log?.tags).join(", "),
    githubUrl: log?.githubUrl || "",
    liveUrl: log?.liveUrl || "",
    ar: { ...NO_TEXT, ...log?.ar },
    en: { ...NO_TEXT, ...log?.en },
    explore: normalizeExplore(log?.explore),
    hadExplore: Boolean(log?.explore),
  };
}

/** The text every log needs in both languages. */
export const logTextFields = (draft) => (draft.isExpandable ? ["title", "description", "content"] : ["title", "description"]);

/** What is wrong with the tag or the links, as { field: error }: `slug`, `slugTaken`, `github` or `live`. */
export function logProblems(draft, logs, editingId) {
  const problems = {};
  const slug = cleanSlug(draft.slug);
  if (!SLUG_PATTERN.test(slug)) problems.slug = "slug";
  else if (logs.some((log) => log.slug === slug && log.id !== editingId)) problems.slug = "slugTaken";
  if (draft.githubUrl.trim() && !safeUrl(draft.githubUrl)) problems.githubUrl = "github";
  if (draft.liveUrl.trim() && !safeUrl(draft.liveUrl)) problems.liveUrl = "live";
  return problems;
}

export function logPayload(draft, imageUrl) {
  const payload = {
    date: draft.date || today(),
    imageUrl,
    isExpandable: draft.isExpandable,
    slug: cleanSlug(draft.slug),
    tags: normalizeTags(draft.tagsStr),
    githubUrl: safeUrl(draft.githubUrl),
    liveUrl: safeUrl(draft.liveUrl),
    ar: trimTexts(draft.ar),
    en: trimTexts(draft.en),
  };
  // The 3D city settings are saved once any is set (and kept in step after that).
  const explore = normalizeExplore(draft.explore);
  if (draft.hadExplore || !exploreIsEmpty(explore)) payload.explore = explore;
  return payload;
}

/** The log being edited, as the public site and the AI would read it. */
export function logAsPost(draft) {
  return normalizePost({ ...draft, id: "draft", slug: cleanSlug(draft.slug), tags: draft.tagsStr });
}

/**
 * Where the post being edited would stand in the 3D city, given every other
 * post: the place id, whether it is a landmark, and which places other posts
 * are pinned to (place id → title).
 */
export function cityPreview(logs, editingId, draft, lang = "en") {
  const others = logs.filter((log) => log.id !== editingId).map((log) => normalizePost({ ...log, createdAt: isoTime(log.createdAt) }));
  const current = normalizePost({
    id: editingId || "new-post",
    slug: cleanSlug(draft.slug),
    date: draft.date,
    createdAt: editingId ? isoTime(logs.find((log) => log.id === editingId)?.createdAt) : new Date().toISOString(),
    en: draft.en,
    ar: draft.ar,
    explore: draft.explore,
  });
  let standsAt = "";
  for (const [placeId, post] of assignPlaces([...others, current])) if (post === current) standsAt = placeId;
  const pinnedBy = new Map(others.filter((post) => post.explore.place).map((post) => [post.explore.place, localizePost(post, lang).title]));
  const kind = standsAt === "grad" ? "graduation" : standsAt === "coop" ? "coop" : "project";
  return { standsAt, pinnedBy, kind };
}

// --- Projects menu -------------------------------------------------------------

export const PROGRESS_STEPS = [0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];

export function snapProgress(value) {
  const n = Number(value) || 0;
  return PROGRESS_STEPS.reduce((best, step) => (Math.abs(step - n) < Math.abs(best - n) ? step : best), 0);
}

export function projectDraft(project) {
  return {
    arName: project?.arName || "",
    enName: project?.enName || "",
    progress: project ? snapProgress(project.progress) : 100,
    slug: project?.slug || "",
  };
}

/** `slug`, `slugTaken` or null. */
export function projectProblem(draft, projects, editingId) {
  const slug = cleanSlug(draft.slug);
  if (!slug) return null;
  if (!SLUG_PATTERN.test(slug)) return "slug";
  return projects.some((project) => project.slug === slug && project.id !== editingId) ? "slugTaken" : null;
}

/** The whole menu with this project added, or changed in its place. */
export function withProject(projects, draft, editingId) {
  const next = {
    id: editingId || crypto.randomUUID(),
    arName: draft.arName.trim(),
    enName: draft.enName.trim(),
    progress: snapProgress(draft.progress),
    slug: cleanSlug(draft.slug),
  };
  return editingId ? projects.map((project) => (project.id === editingId ? { ...project, ...next } : project)) : [...projects, next];
}

/** The site turns a project's name into a link at 100%, when a log has its tag. */
export const projectIsLinked = (project, logs) => Number(project.progress) === 100 && Boolean(project.slug) && logs.some((log) => log.slug === project.slug);

// --- Tech stack ------------------------------------------------------------------

export const skillDraft = (skill, position = 1) => ({
  order: skill?.order || position,
  arTitle: skill?.arTitle || "",
  enTitle: skill?.enTitle || "",
  itemsStr: skill?.items ? skill.items.join(", ") : "",
});

export const splitItems = (text) => text.split(",").map((item) => item.trim()).filter(Boolean);

export const skillPayload = (draft) => ({
  order: Number(draft.order),
  arTitle: draft.arTitle,
  enTitle: draft.enTitle,
  items: splitItems(draft.itemsStr),
});

// --- CV --------------------------------------------------------------------------

export const CV_MAX_BYTES = 700 * 1024;

/** `type`, `size` or null. */
export function cvProblem(file) {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "type";
  return file.size > CV_MAX_BYTES ? "size" : null;
}
