// The facts behind the Seven Seconds case study, from Turki's own write-up of the
// project (counted on 22 December 2026). The texts are in
// dictionaries/case-studies/cv-builder.*.json, by the same ids. The page keeps the
// slug of the project's post, "cv-builder".

const picture = (name, width, height) => ({ src: `/case-studies/cv-builder/${name}.webp`, width, height });

export const STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Postgres", "Drizzle", "Inngest", "Claude", "LaTeX", "Docker", "three.js", "Playwright", "Vitest"];

// --- The seven-second test ---------------------------------------------------

export const TEST_SECONDS = 7;

/** What the visitor is asked after seeing the weak CV. "missing": the CV never said it. */
export const TEST_QUESTIONS = [
  { id: "city", options: ["riyadh", "jeddah", "missing"], answer: "missing" },
  { id: "team", options: ["two", "four", "missing"], answer: "four" },
  { id: "left", options: ["year", "march", "missing"], answer: "missing" },
];

export const REASONS = ["skim", "software", "arabic"];

// --- The product, step by step -----------------------------------------------

const phone = (name) => ({ ...picture(name, 620, 1342), phone: true });

/** The app's screens in order. A step without an Arabic screen shows the English one. */
export const STEPS = [
  { id: "start", shots: { en: picture("start", 1200, 529) } },
  { id: "upload", shots: { en: picture("upload", 1200, 1133) } },
  { id: "diagnosis", shots: { en: picture("diagnosis", 1300, 1268), ar: phone("phone-diagnosis.ar") } },
  { id: "fixes", shots: { en: picture("fixes.en", 1300, 886), ar: picture("fixes.ar", 1300, 921) } },
  { id: "questions", shots: { en: picture("questions", 1200, 1262) } },
  // The part that matters here, the box to confirm, is at the bottom of the screen.
  { id: "review", shots: { en: { ...picture("review", 1200, 1668), end: true }, ar: phone("phone-review.ar") } },
  { id: "download", shots: { en: picture("download", 1200, 1434) } },
  { id: "noCv", shots: { en: picture("no-cv", 1200, 966) } },
];

export const stepShot = (step, lang) => step.shots[lang] ?? step.shots.en;

/** The finished PDFs, made by the project's own templates. */
export const PDFS = { en: picture("cv.en", 1200, 1319), ar: picture("cv.ar", 1200, 1319) };

// --- Nothing invented --------------------------------------------------------

/** Lines a new CV might hold. `traceable`: they state a name, date, number or title that code can look for. */
export const CLAIMS = [
  { id: "title", traceable: true },
  { id: "month", traceable: true },
  { id: "format", traceable: true },
  { id: "meaning", traceable: false },
];

const MONTHS = ["jan يناير", "feb فبراير", "mar مارس", "apr أبريل", "may مايو", "jun يونيو", "jul يوليو", "aug أغسطس", "sep سبتمبر", "oct أكتوبر", "nov نوفمبر", "dec ديسمبر"].map((names) => names.split(" "));
const YEAR = /^\d{4}$/;

const monthNumber = (word) => MONTHS.findIndex((names) => names.includes(word)) + 1;
const dateKey = (year, month) => `${year}-${String(month).padStart(2, "0")}`;

/** A line's words. A month and its year count as one word, however they are written. */
function factWords(line) {
  const words = line.split(/\s+/);
  const facts = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index].toLowerCase();
    const next = words[index + 1];
    const numeric = /^(\d{2})\/(\d{4})$/.exec(word);
    if (numeric) facts.push({ text: words[index], key: dateKey(numeric[2], numeric[1]) });
    else if (monthNumber(word) && YEAR.test(next ?? "")) {
      facts.push({ text: `${words[index]} ${next}`, key: dateKey(next, monthNumber(word)) });
      index += 1;
    } else facts.push({ text: words[index], key: word });
  }
  return facts;
}

/** The new line's words, each with whether it can be traced back to what the person wrote. */
export function traceWords(wrote, says) {
  const known = new Set(factWords(wrote).map(({ key }) => key));
  return factWords(says).flatMap(({ text, key }) => {
    if (known.has(key)) return [{ text, found: true }];
    // A month nobody gave, beside a year somebody did: only the month is made up.
    const [month, year] = text.split(" ");
    if (year && known.has(year)) return [{ text: month, found: false }, { text: year, found: true }];
    return [{ text, found: false }];
  });
}

/** What the code check says about a line: "held", "passes", or "unsure" when there is no fact to trace. */
export function checkClaim({ traceable }, wrote, says) {
  if (!traceable) return "unsure";
  return traceWords(wrote, says).every(({ found }) => found) ? "passes" : "held";
}

// --- The Arabic PDF ----------------------------------------------------------

/** Three lines as software first read them. The middle part of each is what should not be there. */
export const PDF_LINES = [
  { id: "riyadh", fix: "spacing", parts: ["الر", " ", "ياض"] },
  { id: "kingdom", fix: "stretching", parts: ["الممل", "ـ", "كة"] },
  { id: "dates", fix: "dash", parts: ["يناير", " –", " 2023 حتى الآن"] },
];

export const PDF_FIXES = PDF_LINES.map(({ fix }) => fix);

/** The line as people see it, and as software reads it once its fix is on. */
export const cleanLine = ({ parts: [before, , after] }) => before + after;

export const readLine = (line, fixes) => (fixes.includes(line.fix) ? cleanLine(line) : line.parts.join(""));

/** Whether searching the PDF's text for the words finds them. */
export const findInPdf = (words, fixes) => PDF_LINES.some((line) => readLine(line, fixes).includes(words));

// --- Under the hood ----------------------------------------------------------

export const FRONT_PARTS = ["browser", "web", "jobs"];
export const BACK_PARTS = ["database", "files", "ai", "pdf"];

/** One CV from file to PDF: who does each step, and the parts of the system it uses. */
export const RUN = [
  { id: "read", by: "app", uses: ["jobs", "files", "database"] },
  { id: "diagnose", by: "app", uses: ["jobs", "ai", "database"] },
  { id: "suggest", by: "app", uses: ["jobs", "ai", "database"] },
  { id: "decide", by: "person", uses: ["browser", "web", "database"] },
  { id: "answer", by: "person", uses: ["browser", "web", "database"] },
  { id: "build", by: "app", uses: ["jobs", "ai", "database"] },
  { id: "check", by: "app", uses: ["jobs", "database"] },
  { id: "confirm", by: "person", uses: ["browser", "web", "database"] },
  { id: "pdf", by: "app", uses: ["jobs", "pdf", "files"] },
];

/** The step that breaks when the visitor asks for a failure. */
export const FAILING_STEP = RUN.findIndex(({ id }) => id === "suggest");

export const WHYS = ["jobs", "pdf", "door", "latex"];

// --- Fingerprints ------------------------------------------------------------

/** A short code worked out from the exact text (FNV-1a). Enough for a demo, not for real security. */
export function fingerprint(text) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export const LOG_ENTRIES = ["uploaded", "accepted", "confirmed", "made"];

const FIRST_LINK = "00000000";
const sealOf = (before, text) => fingerprint(`${before}|${text}`);

/** Writes the log: each entry carries the seal of the one before it. */
export function writeLog(entries) {
  let before = FIRST_LINK;
  return entries.map(({ id, text }) => {
    const entry = { id, text, before, seal: sealOf(before, text) };
    before = entry.seal;
    return entry;
  });
}

/** The first entry that no longer fits the chain, or -1 when all of them do. */
export function brokenEntry(log) {
  return log.findIndex(({ text, before, seal }, index) => before !== (log[index - 1]?.seal ?? FIRST_LINK) || seal !== sealOf(before, text));
}

// --- The look ----------------------------------------------------------------

export const THEMES = ["light", "dark"];

export const homeShot = (lang, theme) => picture(`home.${lang}.${theme}`, 1600, 1000);

export const COLOURS = [
  { id: "cream", hex: "#f3efe6" },
  { id: "forest", hex: "#1b4d3e" },
  { id: "copper", hex: "#c4783a" },
  { id: "sand", hex: "#e4dccc" },
  { id: "deep", hex: "#0f1f1a" },
  { id: "ink", hex: "#1f1f1c" },
];

export const PHONES = [
  { id: "analysisArabic", shot: phone("phone-diagnosis.ar") },
  { id: "analysisEnglish", shot: phone("phone-diagnosis.en") },
  { id: "fixes", shot: phone("phone-fixes.dark") },
  { id: "review", shot: phone("phone-review.ar") },
];

export const LOOK_NUMBERS = [
  { id: "texts", value: 963 },
  { id: "width", value: 360, unit: "px" },
  { id: "model", value: 72, unit: "KB" },
];

// --- The role and the rules --------------------------------------------------

export const LEADS = ["data", "ai", "pdf", "hosting", "prototype"];
export const PULL_REQUESTS = { merged: 66, byAgents: 64 };
export const NEVER = ["merge", "deploy", "settings", "cv", "prompt"];
export const TIMELINE = ["october", "november", "foundations", "reading", "path"];

// --- Where it stands ---------------------------------------------------------

export const COUNTS = [
  { id: "unit", value: 905 },
  { id: "browser", value: 208 },
  { id: "merged", value: PULL_REQUESTS.merged },
  { id: "decisions", value: 32 },
];

export const BUILT = ["home", "accounts", "upload", "diagnosis", "cv", "noCv", "data", "admin", "waitlist"];
export const IN_REVIEW = ["email", "sharing", "tests"];
export const TO_DO = ["together", "prompts", "pdf", "email", "guides", "interviews", "devices", "security", "beta"];
export const TICKETS = { planned: 96, closed: 33 };
export const LESSONS = ["rules", "screen", "journey", "speed"];
