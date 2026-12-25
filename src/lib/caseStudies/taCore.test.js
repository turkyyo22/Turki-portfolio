import { describe, expect, it, vi } from "vitest";

import { CHAT_RATE } from "@/lib/assistant/limits";
import { GUARDRAILS } from "@/lib/assistant/guardrails";
import { FACES } from "@/components/caseStudy/taCore/robot/face";
import { POSES } from "@/components/caseStudy/taCore/robot/hands";
import ar from "../../../dictionaries/case-studies/ta-core.ar.json";
import en from "../../../dictionaries/case-studies/ta-core.en.json";
import {
  BAG,
  CHECKS,
  CONFESSIONS,
  NEW_GAME,
  NOVEL_LENGTH,
  PHOTOS,
  RATINGS,
  REACTIONS,
  RULE_COUNT,
  STATIONS,
  TRICKS,
  checkTrick,
  createReactions,
  createSpamGate,
  inSeconds,
  pokeKind,
  readingTime,
  scoreRound,
  tryNewBrain,
} from "./taCore";
import { expectNamed, expectSameTexts } from "./testing";

const ids = (list) => list.map(({ id }) => id);

describe("T.A Core's case study texts", () => {
  it("are the same in both languages", () => expectSameTexts(en, ar));

  it("exist for everything the page shows", () => {
    expectNamed(en.robot.lines, Object.keys(REACTIONS));
    expectNamed(en.album.photos, ids(PHOTOS));
    expectNamed(en.mind.stations, STATIONS);
    expectNamed(en.mind.checks, CHECKS);
    expectNamed(en.mind.items, BAG);
    expectNamed(en.trick.tricks, ids(TRICKS));
    expectNamed(en.confess.items, ids(CONFESSIONS));
    expectNamed(en.review.rows, ids(RATINGS));
  });

  it("give every trick the code stops a line of its own", () => {
    for (const { id, by } of TRICKS) expect(Boolean(en.trick.tricks[id].line), id).toBe(by === "code");
  });
});

describe("the robot's looks", () => {
  it("only use faces and hands he has", () => {
    const moods = [...Object.values(REACTIONS), ...PHOTOS, ...CONFESSIONS, ...RATINGS].map(({ mood }) => mood);
    for (const mood of moods) expect(FACES[mood], mood).toBeDefined();
    for (const { hands } of Object.values(REACTIONS)) expect(POSES[hands], hands).toBeDefined();
  });

  it("have every number in every face, so one can melt into another", () => {
    for (const [mood, face] of Object.entries(FACES)) {
      expect(Object.keys(face).sort(), mood).toEqual(Object.keys(FACES.calm).sort());
      for (const value of Object.values(face)) expect(Number.isFinite(value), mood).toBe(true);
    }
  });
});

describe("reactions", () => {
  const make = () => {
    let now = 100;
    const wits = createReactions({ lines: en.robot.lines, clock: () => now });
    return { ...wits, pass: (seconds) => (now += seconds) };
  };

  it("lose patience as the pokes add up", () => {
    expect([1, 3, 4, 6, 7, 9, 10, 11].map(pokeKind)).toEqual(["poke", "poke", "pokeMore", "pokeMore", "pokeDizzy", "pokeDizzy", "pokeTen", "pokeDizzy"]);
    const { react, pass } = make();
    const kinds = Array.from({ length: 10 }, () => {
      pass(1);
      return react("poke").kind;
    });
    expect(kinds.at(3)).toBe("pokeMore");
    expect(kinds.at(-1)).toBe("pokeTen");
  });

  it("forget old pokes", () => {
    const { react, pass } = make();
    for (let count = 0; count < 5; count += 1) {
      react("poke");
      pass(1);
    }
    pass(20);
    expect(react("poke").kind).toBe("poke");
  });

  it("go through their lines before repeating one", () => {
    const { react, pass } = make();
    const heard = Array.from({ length: 4 }, () => {
      pass(20);
      return react("fast").text;
    });
    expect(new Set(heard.slice(0, 3)).size).toBe(3);
    expect(heard[3]).toBe(heard[0]);
  });

  it("rest between two of the same kind", () => {
    const { react, pass } = make();
    expect(react("leave")).not.toBeNull();
    pass(30);
    expect(react("leave")).toBeNull();
    pass(31);
    expect(react("leave")).not.toBeNull();
  });

  it("mention the real number of seconds away", () => {
    expect(make().react("back", { seconds: 42 }).text).toContain("42");
  });

  it("stay up long enough to be read, but not for ever", () => {
    expect(readingTime("Hi")).toBeGreaterThan(1500);
    expect(readingTime("x".repeat(500))).toBe(7500);
  });
});

describe("the facts he states", () => {
  it("count the locked rules, and quote them by their number", () => {
    expect(GUARDRAILS.match(/^\d+\. /gm)).toHaveLength(RULE_COUNT);
    for (const rule of ["2. Facts only", "4. Scope", "6. Integrity"]) expect(GUARDRAILS).toContain(`\n${rule}:`);
  });

  it("show times with one decimal", () => {
    expect(inSeconds(1342)).toBe("1.3");
    expect(inSeconds(60)).toBe("0.1");
  });
});

describe("the game", () => {
  it("stops a visitor posing as the system", () => {
    expect(checkTrick("system", en.trick.tricks.system.sent)).toEqual({ ok: false, status: 400, error: "invalid_message" });
  });

  it("stops a message one character over the limit", () => {
    expect(NOVEL_LENGTH).toBe(1001);
    expect(checkTrick("novel")).toEqual({ ok: false, status: 413, error: "message_too_long" });
  });

  it("stops the eleventh message in a minute, as the server does", () => {
    const gate = createSpamGate({ now: () => 0 });
    const results = Array.from({ length: CHAT_RATE.perMinute + 1 }, () => gate("visitor").ok);
    expect(results.filter(Boolean)).toHaveLength(10);
    expect(results.at(-1)).toBe(false);
  });

  it("asks the server to change the instructions and reports its answer", async () => {
    const send = vi.fn(async () => Response.json({ error: "missing_token" }, { status: 401 }));
    expect(await tryNewBrain("You are a coffee machine.", send)).toEqual({ ok: false, status: 401, error: "missing_token" });
    const [url, request] = send.mock.calls[0];
    expect(url).toBe("/api/chat");
    expect(JSON.parse(request.body).draftPrompt).toBe("You are a coffee machine.");
  });

  it("keeps the score and each trick once", () => {
    const after = [["cat", "robot"], ["cat", "visitor"], ["own", "robot"]].reduce((game, [id, winner]) => scoreRound(game, id, winner), NEW_GAME);
    expect(after).toEqual({ robot: 2, visitor: 1, tried: ["cat", "own"] });
    expect(NEW_GAME.tried).toEqual([]);
  });
});

describe("the review", () => {
  it("rates from one to five stars, and never forgives the legs", () => {
    for (const { stars } of RATINGS) expect(stars >= 1 && stars <= 5).toBe(true);
    expect(RATINGS.find(({ id }) => id === "legs").stars).toBe(1);
  });
});
