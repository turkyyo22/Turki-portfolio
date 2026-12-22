import { RESPONDENTS } from "@/lib/caseStudies/munset";

const WIDTH = 400;
const COLUMNS = 11;
const STEP_X = 34;
const STEP_Y = 40;
// Whole tenths, so the server and the browser write exactly the same positions.
const tenth = (value) => Math.round(value * 10) / 10;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Different people answered each question, so every scene lights a different mix.
// 53 is prime: multiplying by any of these numbers reorders all 53 without repeats.
const SHUFFLES = [1, 23, 31, 12];

/** Where each of the 53 people stands in a scene: an open crowd, or `litCount` of them in front of the rest. */
export function peopleLayout(litCount, scene, isRtl = false) {
  return Array.from({ length: RESPONDENTS }, (_, person) => {
    if (!litCount) {
      const radius = 21 * Math.sqrt(person + 0.5);
      const angle = person * GOLDEN_ANGLE;
      return { x: tenth(WIDTH / 2 + radius * Math.cos(angle) * 1.18), y: tenth(165 + radius * Math.sin(angle)), scale: 0.95, lit: true };
    }

    const order = (person * SHUFFLES[scene % SHUFFLES.length]) % RESPONDENTS;
    const lit = order < litCount;
    const place = lit ? order : order - litCount;
    const litRows = Math.ceil(litCount / COLUMNS);
    const row = Math.floor(place / COLUMNS) + (lit ? 0 : litRows);
    const column = place % COLUMNS;
    const x = WIDTH / 2 + (column - (COLUMNS - 1) / 2) * STEP_X * (isRtl ? -1 : 1);
    // The rest stand a little further back.
    return { x, y: 40 + row * STEP_Y + (lit ? 0 : 26), scale: lit ? 1.1 : 0.8, lit };
  });
}
