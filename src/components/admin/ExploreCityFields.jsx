"use client";

import { useEffect, useRef, useState } from "react";

import { draftExploreLines } from "@/lib/adminApi";
import { EXPLORE_LINE_KINDS, EXPLORE_SIZES, LINE_MAX_CHARS, TAGLINE_MAX_CHARS } from "@/lib/content/normalize";
import { BUILDING_TYPES, districtOf, PLACES, sideStreetById } from "@/lib/explore/city";
import { directionOf, format } from "@/lib/i18n";
import en from "../../../dictionaries/admin.en.json";
import { useAdminText } from "./AdminText";
import Button from "./ui/Button";
import Field, { inputClass } from "./ui/Field";
import { useFeedback } from "./ui/Feedback";
import { Note } from "./ui/Page";

/** "A2 · Old Town, main street (right) · studio" */
export function placeLabel(place, city = en.city) {
  const street = place.at === "main" ? null : sideStreetById(place.at);
  const side = (street ?? place).side > 0 ? city.right : city.left;
  const where = street
    ? format(city.sideStreet, { kind: street.end === "square" ? city.square : city.court, crossing: city.crossings[street.junction], side })
    : format(city.mainStreet, { side });
  return format(city.placeLabel, { id: place.id.toUpperCase(), district: city.districts[districtOf(place)], where, type: city.types[place.type] });
}

const hasLines = (lines) =>
  ["en", "ar"].some((lang) => Object.keys(EXPLORE_LINE_KINDS).some((kind) => lines?.[lang]?.[kind]?.some((line) => line?.trim())) || lines?.[lang]?.tagline?.trim());

/**
 * The "3D city" part of the log editor: where the log's building stands in
 * Explore mode, how it looks, and what the guide robot says about it. Every
 * field is optional; empty ones fall back to the city's own choices and the
 * robot's general lines.
 *
 * `value`: the log's `explore` settings (see normalizeExplore). `onChange(next)`
 * replaces them. `post`: the log being edited (its texts, tags, slug and date),
 * for the AI draft. `kind`: "graduation", "coop" or "project". `standsAt`: the
 * place id the city would give it now, and `pinnedBy`: a Map of place id to the
 * title of another log pinned there.
 */
export default function ExploreCityFields({ value, onChange, post, kind, standsAt, pinnedBy }) {
  const { lang: uiLang, t, errorText } = useAdminText();
  const { confirm } = useFeedback();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [drafted, setDrafted] = useState(false);
  const running = useRef(null);
  const city = t.city;

  useEffect(() => () => running.current?.abort(), []);

  const landmark = kind === "graduation" || kind === "coop";
  const set = (patch) => onChange({ ...value, ...patch });
  const setLine = (lang, lineKind, index, text) => {
    const list = Array.from({ length: EXPLORE_LINE_KINDS[lineKind] }, (_, i) => value.lines?.[lang]?.[lineKind]?.[i] ?? "");
    list[index] = text;
    set({ lines: { ...value.lines, [lang]: { ...value.lines?.[lang], [lineKind]: list } } });
  };
  const setTagline = (lang, text) => set({ lines: { ...value.lines, [lang]: { ...value.lines?.[lang], tagline: text } } });

  const draft = async () => {
    if (hasLines(value.lines) && !(await confirm({ title: city.replaceTitle, text: city.replaceText, action: city.replaceAction }))) return;
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setBusy(true);
    setError("");
    try {
      const lines = await draftExploreLines({ post, signal: controller.signal });
      onChange({ ...value, lines });
      setDrafted(true);
    } catch (failure) {
      if (failure?.name !== "AbortError") setError(errorText(failure));
    } finally {
      if (running.current === controller) {
        running.current = null;
        setBusy(false);
      }
    }
  };

  const place = PLACES.find((entry) => entry.id === standsAt);
  let standing = city.full;
  if (landmark) standing = format(city.landmark, { place: city.landmarks[kind] });
  else if (place) standing = format(value.place ? city.standsAt : city.standsByDate, { place: placeLabel(place, city) });

  const choices = [
    { key: "type", label: city.building, options: BUILDING_TYPES, names: city.types },
    { key: "size", label: city.size, options: EXPLORE_SIZES, names: city.sizes },
  ];
  const languages = [uiLang, uiLang === "ar" ? "en" : "ar"];

  return (
    <div className="space-y-6">
      <p className="rounded-md bg-floor px-3 py-2 text-sm leading-6">{standing}</p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Field label={city.place} className="sm:col-span-3">
          {(field) => (
            <select disabled={landmark} {...field} value={landmark ? "" : value.place} onChange={(event) => set({ place: event.target.value })} className={inputClass}>
              <option value="">{city.placeAuto}</option>
              {PLACES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {placeLabel(entry, city) + (pinnedBy?.has(entry.id) ? ` (${format(city.pinned, { title: pinnedBy.get(entry.id) })})` : "")}
                </option>
              ))}
            </select>
          )}
        </Field>
        {choices.map(({ key, label, options, names }) => (
          <Field key={key} label={label}>
            {(field) => (
              <select disabled={landmark} {...field} value={value[key]} onChange={(event) => set({ [key]: event.target.value })} className={inputClass}>
                <option value="">{city.placeDefault}</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {names[option]}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ))}
        <Field label={city.neon}>
          {(field) => (
            <span className="flex min-h-10 items-center gap-3">
              <input
                {...field}
                type="color"
                value={value.accent || "#ff3df2"}
                onChange={(event) => set({ accent: event.target.value })}
                className="h-10 w-14 shrink-0 cursor-pointer rounded-md border border-edge bg-paper p-1"
              />
              {value.accent ? (
                <button type="button" onClick={() => set({ accent: "" })} className="text-start text-xs text-soft underline underline-offset-4 hover:text-ink">
                  {city.neonReset}
                </button>
              ) : (
                <span className="text-xs text-soft">{city.neonAuto}</span>
              )}
            </span>
          )}
        </Field>
      </div>

      <div className="space-y-4 border-t border-rule pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">{city.lines}</h3>
            <p className="mt-0.5 text-xs leading-5 text-soft">{city.linesHint}</p>
          </div>
          <Button look="ai" size="sm" icon="ai" busy={busy} onClick={draft}>
            {busy ? city.writing : hasLines(value.lines) ? city.rewrite : city.write}
          </Button>
        </div>
        {error && <Note>{error}</Note>}
        {drafted && !error && <Note tone="ai">{city.drafted}</Note>}

        <div className="grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-2">
          {languages.map((lang) => {
            const name = t.common.languages[lang];
            return (
              <fieldset key={lang} className="min-w-0 space-y-4">
                <legend className="mb-1 text-sm font-semibold">{name}</legend>
                {Object.entries(EXPLORE_LINE_KINDS).map(([lineKind, count]) => (
                  <div key={lineKind} className="space-y-1.5">
                    <p className="text-xs leading-5 text-soft">
                      <span className="font-medium text-ink">{city.kinds[lineKind].title}</span> · {city.kinds[lineKind].hint}
                    </p>
                    {Array.from({ length: count }, (_, index) => (
                      <input
                        key={index}
                        type="text"
                        dir={directionOf(lang)}
                        lang={lang}
                        maxLength={LINE_MAX_CHARS}
                        value={value.lines?.[lang]?.[lineKind]?.[index] ?? ""}
                        onChange={(event) => setLine(lang, lineKind, index, event.target.value)}
                        aria-label={`${name}: ${city.kinds[lineKind].title} ${index + 1}`}
                        className={inputClass}
                      />
                    ))}
                  </div>
                ))}
                <label className="block space-y-1.5">
                  <span className="block text-xs leading-5 text-soft">
                    <span className="font-medium text-ink">{city.tagline}</span> · {city.taglineHint}
                  </span>
                  <input
                    type="text"
                    dir={directionOf(lang)}
                    lang={lang}
                    maxLength={TAGLINE_MAX_CHARS}
                    value={value.lines?.[lang]?.tagline ?? ""}
                    onChange={(event) => setTagline(lang, event.target.value)}
                    className={inputClass}
                  />
                </label>
              </fieldset>
            );
          })}
        </div>
      </div>
    </div>
  );
}
