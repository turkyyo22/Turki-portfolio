// The facts behind this site's own case study, read from its Git history on
// 22 December 2026 (commit 2f15037, before the page was added). Lines are those
// of the .js, .jsx, .css and .mjs files in src/. The texts are in
// dictionaries/case-studies/portfolio.*.json, by the same ids.

/** Who a commit was made with: Turki alone, or one of the AI tools that sign their commits. */
export const MAKERS = ["self", "cursor", "claude"];

/** The site at five moments. `commits` leaves out merges; `tests` is what `npm test` passed. */
export const VERSIONS = [
  { id: "june", maker: "self", commits: 12, lines: 1898, tests: 0 },
  { id: "october", maker: "cursor", commits: 5, lines: 2673, tests: 0 },
  { id: "november", maker: "claude", commits: 17, lines: 9406, tests: 146 },
  { id: "city", maker: "claude", commits: 4, lines: 22549, tests: 222 },
  { id: "december", maker: "claude", commits: 3, lines: 27160, tests: 252 },
];

/** A version's home page (or its newest part), in the visitor's language. */
export const versionShot = (id, lang) => ({ src: `/case-studies/portfolio/${id}.${lang}.webp`, width: 1600, height: 1000 });

/** Today's lines, by who made the commit that last changed each one (git blame -w). */
export const LINES_BY_MAKER = { self: 810, cursor: 468, claude: 25882 };

export const commitsBy = (maker) => VERSIONS.reduce((sum, version) => sum + (version.maker === maker ? version.commits : 0), 0);

/** The makers' shares as 100 squares, largest remainder first so that they always add up to 100. */
export function shareSquares(lines = LINES_BY_MAKER) {
  const total = MAKERS.reduce((sum, maker) => sum + lines[maker], 0);
  const exact = MAKERS.map((maker) => (lines[maker] / total) * 100);
  const squares = exact.map(Math.floor);
  const byRemainder = MAKERS.map((_, index) => index).sort((a, b) => exact[b] - squares[b] - (exact[a] - squares[a]));
  for (let left = 100 - squares.reduce((sum, count) => sum + count, 0), i = 0; left > 0; left -= 1, i += 1) {
    squares[byRemainder[i]] += 1;
  }
  return Object.fromEntries(MAKERS.map((maker, index) => [maker, squares[index]]));
}

/** What the first version already had, from the top layer to the bottom one. */
export const BASE_LAYERS = ["languages", "content", "dashboard", "assistant", "background"];

/** The dashboard's pictures, taken with sample messages (dashboard-<id>.<lang>.webp). */
export const VIEW_SHOTS = ["overview", "editor", "assistant"];
export const viewShot = (id, lang) => versionShot(`dashboard-${id}`, lang);

/** What the small dashboard on the page starts with. */
export const DEMO_SKILLS = ["Flutter", "React.js", "Python"];
export const MOST_DEMO_SKILLS = 6;
export const DEMO_QUESTIONS = ["roles", "now", "start"];

/** The skills with one more at the end, or the same list when the name is empty, already there, or one too many. */
export function addSkill(skills, name) {
  const skill = name.trim().replace(/\s+/g, " ");
  const known = skills.some((item) => item.toLowerCase() === skill.toLowerCase());
  return !skill || known || skills.length >= MOST_DEMO_SKILLS ? skills : [...skills, skill];
}

/** The list with one item moved a place up. */
export function moveUp(list, index) {
  if (index < 1 || index >= list.length) return list;
  const next = [...list];
  [next[index - 1], next[index]] = [next[index], next[index - 1]];
  return next;
}

/** Three prompts Turki wrote, and what kind of request each of their parts is. */
export const PROMPTS = [
  { id: "features", parts: ["goal", "question", "approval", "quality"] },
  { id: "translator", parts: ["goal", "rule", "question", "quality"] },
  { id: "city", parts: ["context", "rule", "goal", "goal", "proof"] },
];

/** What every change passes on its way to the live site. */
export const GATES = ["plan", "approval", "checks", "preview", "merge"];

/** Changes a visitor can send, and the gate that stops each one (null: none does). */
export const CHANGES = [
  { id: "good", stopsAt: null },
  { id: "rush", stopsAt: "approval" },
  { id: "colour", stopsAt: "checks" },
  { id: "background", stopsAt: "preview" },
  { id: "merge", stopsAt: "merge" },
];

/** Where a change has got to: each gate is "waiting", "passed" or "stopped" once it reaches `step`. */
export function gateStates(stopsAt, step) {
  return GATES.map((gate, index) => {
    if (index > step) return "waiting";
    return gate === stopsAt ? "stopped" : "passed";
  });
}

/** The last step of a change's trip: the gate that stops it, or the live site after all of them. */
export const lastStep = (stopsAt) => (stopsAt ? GATES.indexOf(stopsAt) : GATES.length);

/** Checks that run on the live site, not only before a change is merged. */
export const LIVE_CHECKS = ["roles", "limit", "plan"];

/** Results Turki sent back, besides the city's graphics. */
export const REVIEW_CASES = ["background", "phone", "colour"];

/** What the manual audit will read. None of it has started. */
export const AUDIT_AREAS = ["assistant", "dashboard", "content", "city", "devices"];

export const STACK = ["Next.js", "React", "Tailwind CSS", "Framer Motion", "three.js", "Firebase", "Gemini", "Vitest"];
