"use client";

import { directionOf } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import Tabs from "./Tabs";

/**
 * A piece of the public site inside the dashboard, in the site's own dark look.
 * With `onLangChange` it can be seen in either language.
 */
export default function Stage({ title, lang, onLangChange, className = "", children }) {
  const { t } = useAdminText();
  const languages = ["en", "ar"].map((id) => ({ id, label: t.common.languages[id] }));
  return (
    <section data-stage="" aria-label={title} className={`overflow-hidden rounded-lg ${className}`}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <h2 className="text-sm font-medium">{title}</h2>
        {onLangChange && <Tabs small tabs={languages} value={lang} onChange={onLangChange} label={t.test.site} />}
      </div>
      <div lang={lang} dir={directionOf(lang)}>
        {children}
      </div>
    </section>
  );
}
