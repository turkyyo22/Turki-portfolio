"use client";

import { useState } from "react";

import { OTHER_LANG } from "@/lib/content/bilingual";
import { directionOf, format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import { useFeedback } from "../ui/Feedback";
import { inputClass } from "../ui/Field";
import { Note } from "../ui/Page";
import Tape from "../ui/Tape";
import TranslateButton from "./TranslateButton";
import { useTranslator } from "./useTranslator";

const BOX_HEIGHTS = { description: "min-h-24", content: "min-h-48" };

const hasText = (value) => typeof value === "string" && value.trim() !== "";

/**
 * The English and Arabic text of a log, side by side, with the AI translator:
 * write one language, then fill the other with one click. A translation stays
 * editable and is marked until you change it.
 *
 * `value` is { ar: {...}, en: {...} }; `onChange(lang, patch)` merges `patch`
 * into that language. `missing` ([{ field, lang }]) outlines fields to fill.
 */
export default function BilingualLogFields({ value, onChange, fields, missing = [] }) {
  const { lang: uiLang, t } = useAdminText();
  const { confirm } = useFeedback();
  const [aiFields, setAiFields] = useState([]); // ["en.title", ...]
  const [undo, setUndo] = useState(null); // { lang, previous: { field: text } }
  const { translate, busy, error, clearError } = useTranslator();

  const languages = [uiLang, OTHER_LANG[uiLang]];
  const nameOf = (lang) => t.common.languages[lang];
  const filled = (lang, field) => hasText(value[lang]?.[field]);
  const emptyIn = (lang) => fields.filter((field) => filled(OTHER_LANG[lang], field) && !filled(lang, field));
  const isAi = (lang, field) => aiFields.includes(`${lang}.${field}`);
  const isMissing = (lang, field) => missing.some((gap) => gap.lang === lang && gap.field === field) && !filled(lang, field);
  const somethingToFill = languages.some((lang) => emptyIn(lang).length > 0);
  const isComplete = fields.some((field) => filled("en", field) && filled("ar", field));

  const run = async (to, list, { overwrite = false } = {}) => {
    const from = OTHER_LANG[to];
    if (overwrite) {
      const text = format(t.translate.replaceText, { from: nameOf(from), to: nameOf(to) });
      if (!(await confirm({ title: t.translate.replaceTitle, text, action: t.translate.replaceAction }))) return;
    }
    const source = Object.fromEntries(list.map((field) => [field, value[from][field]]));
    const result = await translate({ from, to, context: "log", fields: source });
    if (!result) return;
    setUndo({ lang: to, previous: Object.fromEntries(list.map((field) => [field, value[to]?.[field] || ""])) });
    onChange(to, result);
    setAiFields((current) => [...new Set([...current, ...list.map((field) => `${to}.${field}`)])]);
  };

  const edit = (lang, field, text) => {
    clearError();
    setAiFields((current) => current.filter((key) => key !== `${lang}.${field}`));
    onChange(lang, { [field]: text });
  };

  const undoTranslation = () => {
    if (!undo) return;
    onChange(undo.lang, undo.previous);
    setAiFields((current) => current.filter((key) => !key.startsWith(`${undo.lang}.`)));
    setUndo(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        {languages.map((to) => {
          const list = emptyIn(to);
          if (list.length > 0) {
            return (
              <TranslateButton key={to} busy={busy} onClick={() => run(to, list)}>
                {format(t.translate.to, { language: nameOf(to) })}
              </TranslateButton>
            );
          }
          if (somethingToFill || !isComplete || busy) return null;
          return (
            <button
              key={to}
              type="button"
              onClick={() => run(to, fields.filter((field) => filled(OTHER_LANG[to], field)), { overwrite: true })}
              className="me-3 min-h-8 text-xs text-soft underline underline-offset-4 transition-colors hover:text-ink"
            >
              {format(t.translate.again, { language: nameOf(to) })}
            </button>
          );
        })}
        {busy && !somethingToFill && <TranslateButton busy />}
      </div>

      {aiFields.length > 0 && (
        <Note tone="ai">
          {t.translate.check}{" "}
          {undo && (
            <button type="button" onClick={undoTranslation} className="font-medium underline underline-offset-2">
              {t.common.undo}
            </button>
          )}
        </Note>
      )}
      {error && <Note>{error}</Note>}

      {fields.map((field) => (
        <div key={field} className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {languages.map((lang) => {
            const Box = field === "title" ? "input" : "textarea";
            return (
              <div key={lang} className="flex min-w-0 flex-col">
                <span className="mb-1.5 flex min-h-6 flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium first-letter:uppercase">{t.translate.fields[field]}</span>
                  <span className="text-soft">{nameOf(lang)}</span>
                  {isAi(lang, field) && <Tape ai>{t.translate.tag}</Tape>}
                </span>
                <Box
                  {...(field === "title" && { type: "text" })}
                  lang={lang}
                  dir={directionOf(lang)}
                  aria-label={`${t.translate.fields[field]} (${nameOf(lang)})`}
                  aria-invalid={isMissing(lang, field) || undefined}
                  placeholder={t.translate.placeholders[field][lang]}
                  value={value[lang]?.[field] || ""}
                  onChange={(event) => edit(lang, field, event.target.value)}
                  className={`${inputClass} flex-1 [field-sizing:content] ${BOX_HEIGHTS[field] ?? ""} ${isMissing(lang, field) ? "border-tape bg-tape/10" : ""}`}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
