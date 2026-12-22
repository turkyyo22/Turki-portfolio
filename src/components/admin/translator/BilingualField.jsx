"use client";

import { useState } from "react";

import { OTHER_LANG } from "@/lib/content/bilingual";
import { directionOf, format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import { inputClass } from "../ui/Field";
import Tape from "../ui/Tape";
import TranslateButton from "./TranslateButton";
import { useTranslator } from "./useTranslator";

/**
 * An English and an Arabic box for the same short text (a name, a title, a
 * question). Fill one, and the empty one offers to translate it. The result
 * stays editable and is marked "AI" until you change it. `grow` is for longer
 * texts: the box wraps and gets taller instead of hiding the end of the line.
 */
export default function BilingualField({ label, hideLabel = false, value, onChange, context, required = false, grow = false, maxLength = 200, placeholders = {} }) {
  const { lang: uiLang, t } = useAdminText();
  const { translate, busy, error, clearError } = useTranslator();
  const [aiLang, setAiLang] = useState(null);
  const [undo, setUndo] = useState(null); // { lang, previous }

  const Box = grow ? "textarea" : "input";
  const oneLine = (text) => text.replace(/\s*\n\s*/g, " ");

  const run = async (to) => {
    const from = OTHER_LANG[to];
    const result = await translate({ from, to, context, fields: { text: value[from] } });
    if (!result) return;
    setUndo({ lang: to, previous: value[to] });
    setAiLang(to);
    onChange(to, result.text.slice(0, maxLength));
  };

  const edit = (lang, text) => {
    clearError();
    if (aiLang === lang) {
      setAiLang(null);
      setUndo(null);
    }
    onChange(lang, text);
  };

  const undoTranslation = () => {
    if (!undo) return;
    onChange(undo.lang, undo.previous);
    setAiLang(null);
    setUndo(null);
  };

  return (
    <div role="group" aria-label={label}>
      {!hideLabel && <p className="mb-1.5 text-sm font-medium">{label}</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[uiLang, OTHER_LANG[uiLang]].map((lang) => {
          const other = OTHER_LANG[lang];
          const canTranslate = !value[lang].trim() && Boolean(value[other].trim());
          return (
            <div key={lang} dir={directionOf(lang)} className="relative min-w-0">
              <Box
                {...(grow ? { rows: 1 } : { type: "text" })}
                lang={lang}
                aria-label={`${label} (${t.common.languages[lang]})`}
                value={value[lang]}
                maxLength={maxLength}
                required={required}
                placeholder={canTranslate ? "" : placeholders[lang]}
                onChange={(event) => edit(lang, oneLine(event.target.value))}
                className={`${inputClass} block ${grow ? "h-full resize-none [field-sizing:content]" : ""} ${aiLang === lang ? "pe-14" : ""}`}
              />
              {canTranslate && (
                <span className="absolute end-1 top-1" dir={directionOf(uiLang)}>
                  <TranslateButton busy={busy} onClick={() => run(lang)} title={format(t.translate.from, { language: t.common.languages[other] })}>
                    {t.translate.action}
                  </TranslateButton>
                </span>
              )}
              {aiLang === lang && (
                <Tape ai className="pointer-events-none absolute end-2 top-2">
                  {t.translate.tag}
                </Tape>
              )}
            </div>
          );
        })}
      </div>
      {aiLang && (
        <p className="mt-1.5 text-xs leading-5 text-soft">
          {t.translate.check}{" "}
          <button type="button" onClick={undoTranslation} className="font-medium text-ink underline underline-offset-2">
            {t.common.undo}
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-1.5 text-xs leading-5 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
