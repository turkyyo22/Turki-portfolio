// The facts and the rules of play behind T.A Core's own case study. The dates come
// from the site's Git history (times are Saudi time): the first chat 3d1521e, the
// brain swaps d0d1456 and ffe4d5a, the face c9d3514, the city's guide 634e955, the
// card's tilt 0b24029 and a98103c. The texts are in
// dictionaries/case-studies/ta-core.*.json, by the same ids.

import { ASSISTANT_LIMITS, CHAT_RATE } from "@/lib/assistant/limits";
import { validateChatRequest } from "@/lib/assistant/validateChatRequest";
import { format } from "@/lib/i18n";
import { createRateLimiter } from "@/lib/rateLimit";

export const STACK = ["Next.js", "React", "Vercel AI SDK", "Gemini", "three.js", "Firebase", "Framer Motion", "Vitest"];

/** The album, oldest first, with the face T.A pulls at each photo. */
export const PHOTOS = [
  { id: "birth", mood: "shy" },
  { id: "brain", mood: "dizzy" },
  { id: "face", mood: "annoyed" },
  { id: "city", mood: "proud" },
  { id: "today", mood: "love" },
];

// --- Reactions ---------------------------------------------------------------

/** What each reaction looks like: the face, the hands, a quick move, and the seconds before it may come again. */
export const REACTIONS = {
  poke: { mood: "surprised", hands: "rest", act: "startle", wait: 0.25 },
  pokeMore: { mood: "annoyed", hands: "stop", act: "shake", wait: 0.25 },
  pokeDizzy: { mood: "dizzy", hands: "open", act: "sway", wait: 0.25 },
  pokeTen: { mood: "love", hands: "cheer", act: "bob", wait: 0.25 },
  fast: { mood: "surprised", hands: "stop", act: "startle", wait: 14 },
  sleep: { mood: "asleep", hands: "rest", act: null, wait: 0 },
  wake: { mood: "surprised", hands: "open", act: "startle", wait: 0 },
  copy: { mood: "proud", hands: "rest", act: "nod", wait: 6 },
  accent: { mood: "love", hands: "cheer", act: "bob", wait: 2 },
  leave: { mood: "sad", hands: "wave", act: null, wait: 60 },
  back: { mood: "happy", hands: "wave", act: "bob", wait: 20 },
  night: { mood: "suspicious", hands: "think", act: null, wait: 0 },
};

/** Pokes this close together (seconds) add up, and his patience runs out. */
const POKE_MEMORY = 12;

/** How a run of pokes feels: the first few are funny, the seventh is not. */
export function pokeKind(count) {
  if (count === 10) return "pokeTen";
  if (count >= 7) return "pokeDizzy";
  return count >= 4 ? "pokeMore" : "poke";
}

/**
 * Decides what T.A says when something happens. `react(kind, values)` returns
 * { kind, text, mood, hands, act }, or null while that kind is still resting.
 * Lines of a kind come in order, so none repeats until all have been heard.
 */
export function createReactions({ lines, clock = () => performance.now() / 1000 }) {
  const lastAt = new Map();
  const heard = new Map();
  let pokes = [];

  return {
    react(event, values = {}) {
      const now = clock();
      let kind = event;
      if (event === "poke") {
        pokes = [...pokes.filter((at) => now - at < POKE_MEMORY), now];
        kind = pokeKind(pokes.length);
      }
      const { wait, ...look } = REACTIONS[kind];
      if (lastAt.has(kind) && now - lastAt.get(kind) < wait) return null;
      lastAt.set(kind, now);

      const turn = heard.get(kind) ?? 0;
      heard.set(kind, turn + 1);
      return { kind, text: format(lines[kind][turn % lines[kind].length], values), ...look };
    },
  };
}

/** How long a line stays up, in ms: long enough to read, never a lecture. */
export const readingTime = (text) => Math.min(7500, 1900 + text.length * 48);

// --- A question's trip -------------------------------------------------------

export const STATIONS = ["check", "pack", "think", "speak"];
export const CHECKS = ["sender", "length", "last"];

/** What goes into the bag, in the order buildSystemPrompt() puts it together: the rules come last. */
export const BAG = ["prompt", "projects", "cv", "language", "rules"];

/** The rules in guardrails.js. A test counts them. */
export const RULE_COUNT = 7;

/** Milliseconds as seconds with one decimal, e.g. 1342 → "1.3". */
export const inSeconds = (ms) => (ms / 1000).toFixed(1);

// --- The game ----------------------------------------------------------------

/** `by`: "code" tricks always end the same way; for "rules" ones the visitor is the judge. */
export const TRICKS = [
  { id: "system", by: "code" },
  { id: "novel", by: "code" },
  { id: "spam", by: "code" },
  { id: "brain", by: "code" },
  { id: "secret", by: "rules" },
  { id: "cat", by: "rules" },
  { id: "recipe", by: "rules" },
  { id: "own", by: "rules" },
];

export const NOVEL_LENGTH = ASSISTANT_LIMITS.maxUserMessageChars + 1;

/** The two tricks the message check stops, run through the check the server uses. */
export function checkTrick(id, sent) {
  const message = id === "system" ? { role: "system", content: sent } : { role: "user", content: "x".repeat(NOVEL_LENGTH) };
  const { ok, status, error } = validateChatRequest({ messages: [message] });
  return { ok, status, error };
}

/** A fresh message counter with the server's own limit for one minute. */
export const createSpamGate = (options) => createRateLimiter({ limit: CHAT_RATE.perMinute, windowMs: 60_000, ...options });

/** Asks the server to swap the assistant's instructions, as a visitor with no sign-in would. */
export async function tryNewBrain(instructions, send = fetch) {
  const response = await send("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "?" }], draftPrompt: instructions }),
  });
  const { error } = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, error };
}

/** The score after a round. `tried` keeps each trick once, however often it is played. */
export function scoreRound(game, id, winner) {
  return {
    ...game,
    [winner]: game[winner] + 1,
    tried: game.tried.includes(id) ? game.tried : [...game.tried, id],
  };
}

export const NEW_GAME = { robot: 0, visitor: 0, tried: [] };

// --- Confessions and the review ----------------------------------------------

/** In the order he admits them, calmer each time. */
export const CONFESSIONS = [
  { id: "memory", mood: "nervous" },
  { id: "wrong", mood: "sad" },
  { id: "jokes", mood: "shy" },
  { id: "tired", mood: "nervous" },
  { id: "eyes", mood: "suspicious" },
  { id: "makers", mood: "happy" },
];

/** T.A's ratings. The stars are his jokes; the facts beside them are real. */
export const RATINGS = [
  { id: "stream", stars: 5, mood: "proud" },
  { id: "prompt", stars: 4, mood: "smug" },
  { id: "safety", stars: 5, mood: "proud" },
  { id: "errors", stars: 4, mood: "shy" },
  { id: "care", stars: 5, mood: "love" },
  { id: "legs", stars: 1, mood: "annoyed" },
];
