import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ar from "../../dictionaries/ar.json";
import en from "../../dictionaries/en.json";
import LostPage from "./LostPage";

const render = (lang, dict) => renderToStaticMarkup(createElement(LostPage, { lang, copy: dict.notFound, links: dict.nav, digitFont: "" }));

describe("the 404 page", () => {
  it.each([
    ["en", "ltr", en, "ar"],
    ["ar", "rtl", ar, "en"],
  ])("in %s has its texts and a way back to that language's pages", (lang, dir, dict, otherLang) => {
    const html = render(lang, dict).replaceAll("&#x27;", "'");
    expect(html).toMatch(new RegExp(`^<div lang="${lang}" dir="${dir}"`));
    for (const text of [dict.notFound.title, dict.notFound.text, dict.notFound.home, dict.notFound.remarks[0]]) {
      expect(html).toContain(text);
    }
    for (const href of [`/${lang}`, `/${lang}#logs`, `/${lang}/explore`, `/${otherLang}`]) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  it("has the same texts in both languages", () => {
    expect(Object.keys(ar.notFound)).toEqual(Object.keys(en.notFound));
    expect(ar.notFound.remarks).toHaveLength(en.notFound.remarks.length);
  });
});
