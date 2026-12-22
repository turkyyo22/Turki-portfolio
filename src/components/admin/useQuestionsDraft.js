"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";

import { refreshPublicSite } from "@/lib/adminApi";
import { sameValue } from "@/lib/adminDrafts";
import { defaultQuestions, normalizeQuestions, QUESTIONS_DOC } from "@/lib/content/questions";
import { auth, db } from "@/lib/firebase";
import { SITE_TEXTS } from "./siteTexts";

export const BUILT_IN_QUESTIONS = defaultQuestions(SITE_TEXTS.en, SITE_TEXTS.ar);

const questionsRef = () => doc(db, ...QUESTIONS_DOC.split("/"));

/** The suggested questions: what the site shows, and the draft being edited. */
export function useQuestionsDraft() {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [saved, setSaved] = useState(null); // null = the built-in questions are live
  const [draft, setDraft] = useState(BUILT_IN_QUESTIONS);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDoc(questionsRef())
      .then((snapshot) => {
        if (cancelled) return;
        const stored = normalizeQuestions(snapshot.data());
        if (stored) {
          setSaved(stored);
          setDraft(stored);
        }
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Loading the questions failed:", error);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const live = saved ?? BUILT_IN_QUESTIONS;

  /** Saves the draft. Returns whether the site shows it already; throws when the save fails. */
  const save = async () => {
    const cleaned = normalizeQuestions(draft);
    setIsSaving(true);
    try {
      await setDoc(questionsRef(), {
        card: cleaned.card,
        chat: cleaned.chat,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || "admin",
      });
      setSaved(cleaned);
      setDraft(cleaned);
      return await refreshPublicSite();
    } finally {
      setIsSaving(false);
    }
  };

  return {
    status,
    draft,
    live,
    isBuiltIn: saved === null,
    isDirty: !sameValue(draft, live),
    isSaving,
    changeList: (name, update) => setDraft((current) => ({ ...current, [name]: update(current[name]) })),
    discard: () => setDraft(live),
    loadBuiltIn: () => setDraft(BUILT_IN_QUESTIONS),
    save,
  };
}
