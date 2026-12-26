import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ar from "../../dictionaries/ar.json";
import en from "../../dictionaries/en.json";
import PrivacyNote from "./PrivacyNote";
import PrivacyPage from "./PrivacyPage";

const DICTIONARIES = { en, ar };
const LANGS = ["en", "ar"];
const clean = (html) => html.replaceAll("&#x27;", "'");
const shape = (value) => (value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)])) : typeof value);

describe("the privacy page", () => {
  it.each(LANGS)("in %s says what is kept, where it goes and how long it stays", (lang) => {
    const { privacy, nav } = DICTIONARIES[lang];
    const html = clean(renderToStaticMarkup(createElement(PrivacyPage, { lang, copy: privacy, accentDict: nav.accent })));
    for (const item of Object.values(privacy.items)) {
      for (const text of [item.title, item.text, item.where, item.keep]) expect(html).toContain(text);
    }
    for (const href of [`/${lang}`, `/${lang}#contact`, `/${lang === "en" ? "ar" : "en"}/privacy`]) expect(html).toContain(`href="${href}"`);
  });

  it("has the same texts in both languages", () => {
    expect(shape(ar.privacy)).toEqual(shape(en.privacy));
  });
});

describe("the privacy notes", () => {
  it.each(LANGS)("in %s sit beside the contact form and the chat, and link to the page without leaving it", (lang) => {
    for (const { privacy } of [DICTIONARIES[lang].contact, DICTIONARIES[lang].assistant]) {
      const html = clean(renderToStaticMarkup(createElement(PrivacyNote, { lang, copy: privacy })));
      expect(html).toContain(privacy.text);
      expect(html).toContain(`href="/${lang}/privacy"`);
      expect(html).toContain('target="_blank"');
    }
  });

  it("name the company the chat goes to", () => {
    for (const lang of LANGS) expect(DICTIONARIES[lang].assistant.privacy.text).toContain("Google");
  });
});
