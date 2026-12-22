"use client";

import { useState } from "react";

import { sameValue } from "@/lib/adminDrafts";
import { useAdminText } from "../AdminText";
import { useFeedback } from "./Feedback";

/** The state of a small form in a side sheet. Closing it with changes asks first. */
export function useFormSheet() {
  const { t } = useAdminText();
  const { confirm } = useFeedback();
  const [sheet, setSheet] = useState(null); // { id, initial, draft }

  const requestClose = async () => {
    const changed = sheet && !sameValue(sheet.draft, sheet.initial);
    const { discardTitle: title, discardText: text, discardAction: action } = t.logEditor;
    if (changed && !(await confirm({ title, text, action, danger: true }))) return;
    setSheet(null);
  };

  return {
    isOpen: Boolean(sheet),
    id: sheet?.id ?? null,
    draft: sheet?.draft ?? null,
    open: (draft, id = null) => setSheet({ id, initial: draft, draft }),
    change: (patch) => setSheet((current) => current && { ...current, draft: { ...current.draft, ...patch } }),
    close: () => setSheet(null),
    requestClose,
  };
}
