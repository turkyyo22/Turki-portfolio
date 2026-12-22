import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { withCover } from "@/lib/caseStudies";
import ar from "../../../dictionaries/case-studies/cv-builder.ar.json";
import en from "../../../dictionaries/case-studies/cv-builder.en.json";
import {
  BUILT,
  CLAIMS,
  COLOURS,
  COUNTS,
  FAILING_STEP,
  FRONT_PARTS,
  BACK_PARTS,
  IN_REVIEW,
  LEADS,
  LESSONS,
  LOG_ENTRIES,
  LOOK_NUMBERS,
  NEVER,
  PDFS,
  PDF_FIXES,
  PDF_LINES,
  PHONES,
  PULL_REQUESTS,
  REASONS,
  RUN,
  STEPS,
  TEST_QUESTIONS,
  THEMES,
  TIMELINE,
  TO_DO,
  WHYS,
  brokenEntry,
  checkClaim,
  cleanLine,
  findInPdf,
  fingerprint,
  homeShot,
  readLine,
  stepShot,
  traceWords,
  writeLog,
} from "./sevenSeconds";
import { expectNamed, expectSameTexts } from "./testing";

const ids = (list) => list.map(({ id }) => id);

describe("the texts", () => {
  it("are the same in both languages", () => expectSameTexts(en, ar));

  it("name everything the page shows", () => {
    for (const copy of [en, ar]) {
      expectNamed(copy.test.questions, ids(TEST_QUESTIONS));
      for (const { id, options } of TEST_QUESTIONS) expectNamed(copy.test.questions[id].options, options);
      expectNamed(copy.test.reasons, REASONS);
      expectNamed(copy.path.steps, ids(STEPS));
      expectNamed(copy.facts.claims, ids(CLAIMS));
      expectNamed(copy.arabic.words, ids(PDF_LINES));
      expectNamed(copy.arabic.fixes, PDF_FIXES);
      expectNamed(copy.engine.parts, [...FRONT_PARTS, ...BACK_PARTS]);
      expectNamed(copy.engine.steps, ids(RUN));
      expectNamed(copy.engine.whys, WHYS);
      expectNamed(copy.locks.log.entries, LOG_ENTRIES);
      expectNamed(copy.look.colours, ids(COLOURS));
      expectNamed(copy.look.phones, ids(PHONES));
      expectNamed(copy.look.numbers, ids(LOOK_NUMBERS));
      expectNamed(copy.role.leads, LEADS);
      expectNamed(copy.role.never, NEVER);
      expectNamed(copy.role.timeline, TIMELINE);
      expectNamed(copy.status.counts, ids(COUNTS));
      expectNamed(copy.status.built, BUILT);
      expectNamed(copy.status.review, IN_REVIEW);
      expectNamed(copy.status.todo, TO_DO);
      expectNamed(copy.status.lessons, LESSONS);
    }
  });
});

describe("the project's cover", () => {
  it("fills in for a post without a picture", () => {
    const { imageUrl } = withCover({ slug: "cv-builder", imageUrl: "" });
    expect(existsSync(`public${imageUrl}`)).toBe(true);
  });

  it("never replaces a picture from the dashboard, or touches other posts", () => {
    const own = { slug: "cv-builder", imageUrl: "https://i.ibb.co/x/own.webp" };
    const other = { slug: "coop", imageUrl: "" };
    expect(withCover(own)).toBe(own);
    expect(withCover(other)).toBe(other);
  });
});

it("has every picture the page shows", () => {
  const shots = ["en", "ar"].flatMap((lang) => [...STEPS.map((step) => stepShot(step, lang)), PDFS[lang], ...THEMES.map((theme) => homeShot(lang, theme))]);
  for (const { src } of [...shots, ...PHONES.map(({ shot }) => shot)]) expect(existsSync(`public${src}`), src).toBe(true);
});

describe("the seven-second test", () => {
  it("asks only what the weak CV does or does not say", () => {
    for (const { id, options, answer } of TEST_QUESTIONS) expect(options, id).toContain(answer);
    for (const copy of [en, ar]) {
      const weak = Object.values(copy.test.cv.weak).join(" ");
      const { city, team } = copy.test.questions;
      expect(weak).toContain(team.options.four);
      expect(weak).not.toContain(city.options.riyadh);
      expect(weak).not.toContain(city.options.jeddah);
    }
  });
});

describe("the fact check", () => {
  const claim = (id) => CLAIMS.find((item) => item.id === id);
  const verdictIn = (copy, id) => checkClaim(claim(id), copy.facts.claims[id].wrote, copy.facts.claims[id].says);

  it("decides the same in both languages", () => {
    for (const copy of [en, ar]) {
      expect(verdictIn(copy, "title")).toBe("held");
      expect(verdictIn(copy, "month")).toBe("held");
      expect(verdictIn(copy, "format")).toBe("passes");
      expect(verdictIn(copy, "meaning")).toBe("unsure");
    }
  });

  it("points at the made-up word only", () => {
    const madeUp = (wrote, says) => traceWords(wrote, says).filter(({ found }) => !found).map(({ text }) => text);
    expect(madeUp("Data Analyst", "Senior Data Analyst")).toEqual(["Senior"]);
    expect(madeUp("2023", "Mar 2023")).toEqual(["Mar"]);
    expect(madeUp("محللة بيانات", "محللة بيانات أولى")).toEqual(["أولى"]);
  });

  it("knows a date however it is written, and a different date from it", () => {
    expect(traceWords("01/2023", "يناير 2023")).toEqual([{ text: "يناير 2023", found: true }]);
    expect(traceWords("01/2023", "Feb 2023").some(({ found }) => !found)).toBe(true);
  });
});

describe("the Arabic PDF", () => {
  it("finds nothing until each line's own fix is on", () => {
    for (const line of PDF_LINES) {
      const words = cleanLine(line);
      expect(findInPdf(words, []), line.id).toBe(false);
      expect(findInPdf(words, PDF_FIXES.filter((fix) => fix !== line.fix)), line.id).toBe(false);
      expect(findInPdf(words, [line.fix]), line.id).toBe(true);
      expect(readLine(line, PDF_FIXES)).toBe(words);
    }
  });
});

describe("the run of one CV", () => {
  it("uses only parts of the system, and fails at a step of the app", () => {
    for (const { id, uses } of RUN) for (const part of uses) expect([...FRONT_PARTS, ...BACK_PARTS], id).toContain(part);
    expect(RUN[FAILING_STEP].by).toBe("app");
  });
});

describe("the fingerprints", () => {
  const entries = LOG_ENTRIES.map((id) => ({ id, text: en.locks.log.entries[id].text }));

  it("change with a single letter", () => {
    expect(fingerprint("Never add a fact")).toMatch(/^[0-9a-f]{8}$/);
    expect(fingerprint("Never add a fact")).toBe(fingerprint("Never add a fact"));
    expect(fingerprint("Never add a fact")).not.toBe(fingerprint("Never add a fact."));
  });

  it("hold an untouched log together", () => expect(brokenEntry(writeLog(entries))).toBe(-1));

  it("show where an entry was changed", () => {
    const log = writeLog(entries);
    log.forEach((_, index) => {
      const forged = log.map((entry, at) => (at === index ? { ...entry, text: en.locks.log.entries[entry.id].forged } : entry));
      expect(brokenEntry(forged)).toBe(index);
    });
  });

  it("show where an entry was removed", () => {
    const log = writeLog(entries);
    for (let index = 0; index < log.length - 1; index += 1) expect(brokenEntry(log.filter((_, at) => at !== index))).toBe(index);
  });
});

it("the page's numbers match each other", () => {
  expect(PULL_REQUESTS.byAgents).toBeLessThanOrEqual(PULL_REQUESTS.merged);
  for (const copy of [en, ar]) expect(copy.role.decisions && copy.test.lead).toContain("7.4");
});
