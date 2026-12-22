"use client";

import { createContext, useContext, useMemo } from "react";

import ar from "../../../dictionaries/admin.ar.json";
import en from "../../../dictionaries/admin.en.json";
import { format } from "@/lib/i18n";

const TEXTS = { en, ar };

function textFor(lang) {
  const t = TEXTS[lang] ?? en;
  return {
    lang: TEXTS[lang] ? lang : "en",
    t,
    /** The message for a failed save, upload or AI request, by its error code. */
    errorText: (error, values) => format(t.errors[error?.code ?? error] || t.errors.default, values),
  };
}

const AdminTextContext = createContext(textFor("en"));

/** The dashboard's language: `lang`, its texts `t`, and `errorText(error)`. */
export function AdminTextProvider({ lang, children }) {
  const value = useMemo(() => textFor(lang), [lang]);
  return <AdminTextContext.Provider value={value}>{children}</AdminTextContext.Provider>;
}

export const useAdminText = () => useContext(AdminTextContext);
