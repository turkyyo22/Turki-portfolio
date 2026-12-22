import { describe, expect, it } from "vitest";

import ar from "../../dictionaries/ar.json";
import en from "../../dictionaries/en.json";
import lock from "../../package-lock.json";
import pkg from "../../package.json";
import { format } from "./i18n";
import { SITE_VERSION } from "./site";

describe("the site's version", () => {
  it("is the same everywhere it is written", () => {
    expect([pkg.version, lock.version, lock.packages[""].version]).toEqual([SITE_VERSION, SITE_VERSION, SITE_VERSION]);
  });

  it("is what the footer shows, in both languages", () => {
    expect(format(en.footer.version, { version: SITE_VERSION })).toBe(`v${SITE_VERSION}`);
    expect(format(ar.footer.version, { version: SITE_VERSION })).toBe(`الإصدار ${SITE_VERSION}`);
  });
});
