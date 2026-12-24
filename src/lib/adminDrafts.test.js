import { describe, expect, it } from "vitest";

import { coverOf } from "@/lib/caseStudies";
import ar from "../../dictionaries/admin.ar.json";
import en from "../../dictionaries/admin.en.json";
import {
  cityPreview,
  CV_MAX_BYTES,
  cvProblem,
  formatDay,
  logDraft,
  logPayload,
  logProblems,
  logTextFields,
  projectDraft,
  projectIsLinked,
  projectProblem,
  skillDraft,
  skillPayload,
  snapProgress,
  withProject,
} from "./adminDrafts";

const LOG = {
  id: "1",
  date: "2026-05-01",
  slug: "munset",
  isExpandable: true,
  imageUrl: "https://i.ibb.co/x/a.webp",
  tags: ["Next.js", "Firebase"],
  githubUrl: "",
  liveUrl: "https://example.com/",
  en: { title: "Munset", description: "A listener", content: "Text" },
  ar: { title: "منصت", description: "مستمع", content: "نص" },
};

describe("logs", () => {
  it("are saved as they were when nothing is edited", () => {
    const { id, ...stored } = LOG;
    expect(logPayload(logDraft(LOG), LOG.imageUrl)).toEqual(stored);
    expect(id).toBe("1");
  });

  it("start with today's date and a details window", () => {
    const draft = logDraft(null);
    expect(draft.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(logTextFields(draft)).toEqual(["title", "description", "content"]);
    expect(logTextFields({ ...draft, isExpandable: false })).toEqual(["title", "description"]);
  });

  it("clean the tag, the technologies and the text", () => {
    const draft = { ...logDraft(null), slug: " Car-Rental ", tagsStr: "React, react, , CSS", en: { title: " Hi ", description: "", content: "" } };
    expect(logPayload(draft, "")).toMatchObject({ slug: "car-rental", tags: ["React", "CSS"], en: { title: "Hi" } });
  });

  it("keep 3D city settings only once there are any", () => {
    const draft = logDraft(LOG);
    expect(logPayload(draft, "")).not.toHaveProperty("explore");
    expect(logPayload({ ...draft, explore: { ...draft.explore, size: "large" } }, "").explore.size).toBe("large");
    expect(logPayload(logDraft({ ...LOG, explore: { size: "" } }), "")).toHaveProperty("explore");
  });

  it("need a free tag and full links", () => {
    const draft = logDraft(LOG);
    expect(logProblems(draft, [LOG], "1")).toEqual({});
    expect(logProblems(draft, [LOG], null)).toEqual({ slug: "slugTaken" });
    expect(logProblems({ ...draft, slug: "two words", githubUrl: "github.com/me", liveUrl: "javascript:alert(1)" }, [], null)).toEqual({ slug: "slug", githubUrl: "github", liveUrl: "live" });
  });

  it("know where they stand in the 3D city", () => {
    const pinned = { ...LOG, id: "2", slug: "other", explore: { place: "b1" } };
    const { standsAt, pinnedBy, kind } = cityPreview([LOG, pinned], "1", logDraft(LOG), "ar");
    expect(standsAt).not.toBe("");
    expect(standsAt).not.toBe("b1");
    expect(pinnedBy.get("b1")).toBe("منصت");
    expect(kind).toBe("project");
    expect(cityPreview([], null, { ...logDraft(LOG), slug: "coop" }).kind).toBe("coop");
  });
});

describe("projects menu", () => {
  const projects = [
    { id: "a", enName: "One", arName: "واحد", progress: 100, slug: "one", order: 1 },
    { id: "b", enName: "Two", arName: "اثنان", progress: 40, slug: "", order: 2 },
  ];

  it("snaps progress to the slider's steps", () => {
    expect([0, 4, 7, 52, 99, "abc"].map(snapProgress)).toEqual([0, 0, 10, 50, 100, 0]);
  });

  it("changes a project in place, or adds it at the end", () => {
    const edited = withProject(projects, { ...projectDraft(projects[0]), enName: " First " }, "a");
    expect(edited.map((project) => project.enName)).toEqual(["First", "Two"]);
    expect(edited[0].order).toBe(1);
    const added = withProject(projects, { arName: "ثلاثة", enName: "Three", progress: 12, slug: "" }, null);
    expect(added).toHaveLength(3);
    expect(added[2]).toMatchObject({ enName: "Three", progress: 10 });
    expect(added[2].id).toBeTruthy();
  });

  it("accepts an empty or unique log tag only", () => {
    expect(projectProblem({ slug: "" }, projects, null)).toBeNull();
    expect(projectProblem({ slug: "one" }, projects, "a")).toBeNull();
    expect(projectProblem({ slug: "one" }, projects, null)).toBe("slugTaken");
    expect(projectProblem({ slug: "a b" }, projects, null)).toBe("slug");
  });

  it("links a finished project to the log with its tag", () => {
    expect(projectIsLinked(projects[0], [{ slug: "one" }])).toBe(true);
    expect(projectIsLinked(projects[0], [])).toBe(false);
    expect(projectIsLinked({ ...projects[0], progress: 95 }, [{ slug: "one" }])).toBe(false);
  });
});

it("saves a skill category's order as a number and its skills as a list", () => {
  const draft = { ...skillDraft({ order: 2, enTitle: "AI", arTitle: "ذكاء", items: ["Gemini", "OpenAI"] }), order: "3" };
  expect(skillPayload(draft)).toEqual({ order: 3, enTitle: "AI", arTitle: "ذكاء", items: ["Gemini", "OpenAI"] });
});

it("only takes a PDF of up to 700 KB as the CV", () => {
  expect(cvProblem({ name: "cv.PDF", type: "", size: CV_MAX_BYTES })).toBeNull();
  expect(cvProblem({ name: "cv.docx", type: "application/msword", size: 10 })).toBe("type");
  expect(cvProblem({ name: "cv.pdf", type: "application/pdf", size: CV_MAX_BYTES + 1 })).toBe("size");
});

it("writes dates in the dashboard's language, with Latin digits", () => {
  expect(formatDay("2026-05-01", "en")).toBe("1 May 2026");
  expect(formatDay("2026-05-01", "ar")).toMatch(/2026/);
  expect(formatDay({ toDate: () => new Date(2026, 4, 1) }, "en")).toBe("1 May 2026");
  expect(formatDay("", "en")).toBe("");
});

describe("the dashboard's texts", () => {
  const flatten = (node, path = "") => Object.entries(node).flatMap(([key, value]) => (typeof value === "string" ? [[path + key, value]] : flatten(value, `${path}${key}.`)));
  const slots = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

  it("exist in both languages, with the same blanks to fill", () => {
    const arabic = new Map(flatten(ar));
    const english = new Map(flatten(en));
    expect([...arabic.keys()].sort()).toEqual([...english.keys()].sort());
    for (const [key, value] of english) expect(slots(arabic.get(key)), key).toEqual(slots(value));
  });
});

describe("a log's cover in the dashboard", () => {
  it("is the one visitors see: its own picture, or the one its case study brings", () => {
    expect(coverOf({ slug: "cv-builder", imageUrl: "https://i.ibb.co/a/b.png" })).toBe("https://i.ibb.co/a/b.png");
    expect(coverOf({ slug: "cv-builder", imageUrl: "" })).toBe("/case-studies/cv-builder/cover.webp");
    expect(coverOf({ slug: "munset", imageUrl: "javascript:alert(1)" })).toBe("");
  });
});
