import { describe, expect, it } from "vitest";

import { applyPathLanguageScript } from "@/lib/i18n";

/** Runs the 404 page's <head> script at an address, and returns <html>'s language and direction. */
function languageAt(pathname) {
  const html = { lang: "en", dir: "ltr" };
  new Function("location", "document", applyPathLanguageScript)({ pathname }, { documentElement: html });
  return `${html.lang} ${html.dir}`;
}

describe("the 404 page's <head> script", () => {
  it.each(["/ar", "/ar/", "/ar/projects", "/ar/projects/old-name"])("shows Arabic at %s", (pathname) => {
    expect(languageAt(pathname)).toBe("ar rtl");
  });

  it.each(["/", "/en/projects", "/old.html", "/arabic/projects", "/AR/projects", "/constructor/x"])("shows English at %s", (pathname) => {
    expect(languageAt(pathname)).toBe("en ltr");
  });
});
