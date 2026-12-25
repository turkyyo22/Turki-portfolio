import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { flowLayout } from "@/components/caseStudy/flowLayout";
import { peopleLayout } from "@/components/caseStudy/peopleLayout";
import { CASE_STUDIES, caseStudyPath, hasCaseStudy } from "@/lib/caseStudies";
import ar from "../../../dictionaries/case-studies/munset.ar.json";
import en from "../../../dictionaries/case-studies/munset.en.json";
import {
  APPS,
  BARRIERS,
  COMFORT,
  CRITERIA,
  DIAGRAMS,
  FILE_MOVES,
  MESSAGE_PATH,
  PEOPLE_SCENES,
  PHASES,
  RESPONDENTS,
  TASK_EXAMPLES,
  TASK_LIBRARY,
  TEST_CASES,
  TEST_GROUPS,
  WANTED,
  criteriaMet,
  filesByFolder,
} from "./munset";
import { expectNamed, expectSameTexts } from "./testing";

describe("the case study's text", () => {
  it("has the same texts and placeholders in both languages", () => {
    expectSameTexts(en, ar);
  });

  it.each([
    ["en", en],
    ["ar", ar],
  ])("names everything the page draws (%s)", (_, copy) => {
    const ids = (list) => list.map(({ id }) => id);
    expectNamed(copy.problem.scenes, ids(PEOPLE_SCENES));
    expectNamed(copy.problem.barriers, ids(BARRIERS));
    expectNamed(copy.problem.wanted, ids(WANTED));
    expectNamed(copy.problem.comfortRows, ids(COMFORT));
    expectNamed(copy.market.criteria, CRITERIA);
    expectNamed(copy.solution.library, TASK_LIBRARY);
    expectNamed(copy.solution.examples, ids(TASK_EXAMPLES));
    expectNamed(copy.system.path, ids(MESSAGE_PATH));
    expectNamed(copy.role.phases, ids(PHASES));
    expectNamed(copy.role.tasks, PHASES.flatMap(({ mine }) => mine));
    expectNamed(copy.diagrams.items, ids(DIAGRAMS));
    expectNamed(copy.result.groups, ids(TEST_GROUPS));
    expect(copy.problem.comfortScale).toHaveLength(COMFORT[0].counts.length);
  });
});

describe("the case study's numbers", () => {
  it("counts every person once in single-answer questions, and nobody twice in the others", () => {
    for (const { counts } of COMFORT) expect(counts.reduce((sum, count) => sum + count, 0)).toBe(RESPONDENTS);
    for (const { count } of [...BARRIERS, ...WANTED, ...PEOPLE_SCENES]) expect(count).toBeLessThanOrEqual(RESPONDENTS);
  });

  it("compares every app on all 13 criteria", () => {
    expect(CRITERIA).toHaveLength(13);
    for (const app of APPS) expect(app.has, app.name).toMatch(/^[01]{13}$/);
    expect(Object.fromEntries(APPS.map((app) => [app.id, criteriaMet(app)]))).toMatchObject({ munset: 13, wysa: 11, hakini: 2 });
  });

  it("picks one to three tasks per example, all from the library of 20", () => {
    expect(new Set(TASK_LIBRARY).size).toBe(20);
    for (const { id, picks } of TASK_EXAMPLES) {
      expect(picks.length, id).toBeGreaterThanOrEqual(1);
      expect(picks.length, id).toBeLessThanOrEqual(3);
      for (const pick of picks) expect(TASK_LIBRARY).toContain(pick);
    }
  });

  it("moves 24 different files, all present before and after", () => {
    expect(new Set(FILE_MOVES.map(({ name }) => name)).size).toBe(24);
    const names = (side) => filesByFolder(side).flatMap(({ files }) => files).sort();
    expect(names("from")).toEqual(names("to"));
  });

  it("adds up to the report's 57 test cases", () => {
    expect(TEST_CASES).toBe(57);
  });

  it("has an image file for every diagram", () => {
    for (const { src } of DIAGRAMS) expect(existsSync(new URL(`../../../public${src}`, import.meta.url)), src).toBe(true);
  });
});

describe("the case study's drawings", () => {
  it("lights exactly the counted people, each standing in their own place", () => {
    PEOPLE_SCENES.forEach(({ id, count }, scene) => {
      for (const isRtl of [false, true]) {
        const people = peopleLayout(count, scene, isRtl);
        expect(people).toHaveLength(RESPONDENTS);
        expect(people.filter(({ lit }) => lit), id).toHaveLength(count || RESPONDENTS);
        expect(new Set(people.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)).size, id).toBe(RESPONDENTS);
      }
    });
  });

  it("mirrors the system diagram in Arabic and keeps every part inside it", () => {
    for (const shape of ["wide", "tall"]) {
      const ltr = flowLayout(shape);
      const rtl = flowLayout(shape, true);
      for (const [id, point] of Object.entries(ltr.points)) {
        expect(rtl.points[id].x, id).toBeCloseTo(ltr.width - point.x);
        expect(point.x, id).toBeGreaterThan(0);
        expect(point.x, id).toBeLessThan(ltr.width);
        expect(point.y, id).toBeLessThan(ltr.height);
      }
    }
  });
});

describe("case study links", () => {
  it("knows which projects have one", () => {
    expect(CASE_STUDIES).toEqual(["munset", "car-rental", "portfolio", "cv-builder", "ta-core"]);
    expect(hasCaseStudy("munset")).toBe(true);
    expect(hasCaseStudy("")).toBe(false);
    expect(caseStudyPath("ar", "munset")).toBe("/ar/projects/munset");
  });
});
