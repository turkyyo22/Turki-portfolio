import { describe, expect, it } from "vitest";

import { lookAtCursor } from "@/lib/botLook";

/** Where a robot centred at (500, 400) looks for a pointer event. */
function lookFor(event) {
  const look = new Map();
  const robot = {
    getBoundingClientRect: () => ({ left: 450, top: 350, width: 100, height: 100 }),
    style: { setProperty: (name, value) => look.set(name, value) },
  };
  lookAtCursor(robot, { pointerType: "mouse", ...event });
  return [look.get("--look-x"), look.get("--look-y")];
}

describe("lookAtCursor", () => {
  it("looks straight ahead when the cursor is on the robot's centre", () => {
    expect(lookFor({ clientX: 500, clientY: 400 })).toEqual(["0.00", "0.00"]);
  });

  it("turns further the farther the cursor is, up to the edge of the eyes", () => {
    expect(lookFor({ clientX: 650, clientY: 325 })).toEqual(["0.50", "-0.25"]);
    expect(lookFor({ clientX: 2000, clientY: -900 })).toEqual(["1.00", "-1.00"]);
  });

  it("ignores touch, and a robot that isn't on the page", () => {
    expect(lookFor({ clientX: 650, clientY: 325, pointerType: "touch" })).toEqual([undefined, undefined]);
    expect(() => lookAtCursor(null, { clientX: 0, clientY: 0 })).not.toThrow();
  });
});
