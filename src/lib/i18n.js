export const LOCALES = ["en", "ar"];
export const DEFAULT_LOCALE = "en";

export const isLocale = (value) => LOCALES.includes(value);
export const directionOf = (lang) => (lang === "ar" ? "rtl" : "ltr");

/**
 * Runs in the <head> of the 404 page, which is the same file for every address:
 * gives <html> the language the address starts with (/ar/…) before the page is
 * painted. Any other address keeps the default language the page is built with.
 */
export const applyPathLanguageScript = `(function(){var l=location.pathname.split("/")[1],d=${JSON.stringify(
  Object.fromEntries(LOCALES.map((lang) => [lang, directionOf(lang)]))
)};if(d.hasOwnProperty(l)){document.documentElement.lang=l;document.documentElement.dir=d[l];}})();`;

/** Fills `{name}` placeholders in a dictionary string. */
export function format(template, values = {}) {
  return String(template || "").replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}
