import { expect } from "vitest";

/** Every path to a text in a dictionary, e.g. "hero.facts.0.label". */
function textPaths(value, path = "") {
  if (typeof value === "string") return [path];
  return Object.entries(value).flatMap(([key, child]) => textPaths(child, path ? `${path}.${key}` : key));
}

const textAt = (copy, path) => path.split(".").reduce((value, key) => value[key], copy);
const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

/** Both languages have the same texts, none empty, with the same {placeholders}. */
export function expectSameTexts(en, ar) {
  expect(textPaths(ar).sort()).toEqual(textPaths(en).sort());
  for (const path of textPaths(en)) {
    expect(textAt(en, path).trim(), path).not.toBe("");
    expect(textAt(ar, path).trim(), path).not.toBe("");
    expect(placeholders(textAt(ar, path)), path).toEqual(placeholders(textAt(en, path)));
  }
}

/** Every id has a text of its own in the group. */
export function expectNamed(group, ids) {
  for (const id of ids) expect(group[id], id).toBeDefined();
}
