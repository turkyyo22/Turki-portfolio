"use client";

import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import TranslateButton from "./TranslateButton";

/**
 * Shown after a save attempt when a language is incomplete. It names what's
 * missing and offers to translate it and save in one step.
 * `gaps` comes from bilingualGaps().
 */
export default function MissingLanguageNotice({ gaps, busy, error, onTranslateAndSave }) {
  const { lang: uiLang, t } = useAdminText();
  if (gaps.blank.length === 0 && gaps.missing.length === 0) return null;

  const listFields = (fields) => fields.map((field) => t.translate.fields[field] || field).join(uiLang === "ar" ? "، " : ", ");
  const byLang = ["en", "ar"]
    .map((lang) => ({ lang, fields: gaps.missing.filter((gap) => gap.lang === lang).map((gap) => gap.field) }))
    .filter((entry) => entry.fields.length > 0);

  return (
    <div role="alert" className="space-y-2 rounded-md border border-tape/40 bg-tape/10 p-4 text-sm leading-6">
      <p className="font-semibold">{t.translate.missingTitle}</p>
      {gaps.blank.length > 0 && <p>{format(t.translate.blank, { fields: listFields(gaps.blank) })}</p>}
      {byLang.map(({ lang, fields }) => (
        <p key={lang}>{format(t.translate.missing, { language: t.common.languages[lang], fields: listFields(fields) })}</p>
      ))}
      {gaps.blank.length === 0 && byLang.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <TranslateButton busy={busy} onClick={onTranslateAndSave}>
            {t.translate.missingAction}
          </TranslateButton>
          <span className="text-xs">{t.translate.missingHint}</span>
        </div>
      )}
      {error && <p className="text-danger">{error}</p>}
    </div>
  );
}
