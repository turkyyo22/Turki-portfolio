"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, runTransaction } from "firebase/firestore";

import { refreshPublicSite } from "@/lib/adminApi";
import { sameValue } from "@/lib/adminDrafts";
import { DEFAULT_PROMPT } from "@/lib/assistant/defaultPrompt";
import { ASSISTANT_HISTORY_DOC, ASSISTANT_HISTORY_SIZE, ASSISTANT_LIMITS, ASSISTANT_SETTINGS_DOC } from "@/lib/assistant/limits";
import { auth, db } from "@/lib/firebase";

const settingsRef = () => doc(db, ...ASSISTANT_SETTINGS_DOC.split("/"));
const historyRef = () => doc(db, ...ASSISTANT_HISTORY_DOC.split("/"));

/** Only the parts an admin edits, from the live settings or an old version. */
const editable = (source) => ({ prompt: source.prompt, includeProjects: source.includeProjects !== false, includeCv: source.includeCv !== false });

export const BUILT_IN_PROMPT = editable({ prompt: DEFAULT_PROMPT });

/** The assistant's prompt: what is live, the draft being edited, and its published versions. */
export function usePromptDraft() {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [live, setLive] = useState(null); // null = the built-in prompt is live
  const [draft, setDraft] = useState(BUILT_IN_PROMPT);
  const [history, setHistory] = useState([]);
  const [isPublishing, setIsPublishing] = useState(false);

  const baseline = live ? editable(live) : BUILT_IN_PROMPT;
  const isDirty = !sameValue(draft, baseline);
  const isTooLong = draft.prompt.length > ASSISTANT_LIMITS.maxPromptChars;

  useEffect(() => {
    let cancelled = false;
    Promise.all([getDoc(settingsRef()), getDoc(historyRef())])
      .then(([settingsSnap, historySnap]) => {
        if (cancelled) return;
        const stored = settingsSnap.data();
        if (stored?.prompt?.trim()) {
          setLive({ ...editable(stored), version: stored.version || 0, updatedAt: stored.updatedAt || "" });
          setDraft(editable(stored));
        }
        setHistory(Array.isArray(historySnap.data()?.versions) ? historySnap.data().versions : []);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Loading assistant settings failed:", error);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Makes the draft live. Returns its version and whether visitors have it already; throws when the save fails. */
  const publish = async () => {
    setIsPublishing(true);
    try {
      const savedBy = auth.currentUser?.email || "admin";
      const savedAt = new Date().toISOString();
      const entry = { ...draft, prompt: draft.prompt.trim(), savedAt, savedBy };

      // One atomic write: the live settings and the version history never disagree.
      const published = await runTransaction(db, async (transaction) => {
        const [currentSnap, historySnap] = await Promise.all([transaction.get(settingsRef()), transaction.get(historyRef())]);
        const version = (Number(currentSnap.data()?.version) || 0) + 1;
        const versions = [{ ...entry, version }, ...(historySnap.data()?.versions || [])].slice(0, ASSISTANT_HISTORY_SIZE);
        transaction.set(settingsRef(), { ...editable(entry), version, updatedAt: savedAt, updatedBy: savedBy });
        transaction.set(historyRef(), { versions });
        return { version, versions };
      });

      const refreshed = await refreshPublicSite("assistant");
      setLive({ ...editable(entry), version: published.version, updatedAt: savedAt });
      setDraft(editable(entry));
      setHistory(published.versions);
      return { version: published.version, refreshed };
    } finally {
      setIsPublishing(false);
    }
  };

  return {
    status,
    live,
    draft,
    history,
    isDirty,
    isTooLong,
    isPublishing,
    canPublish: isDirty && !isPublishing && !isTooLong && draft.prompt.trim() !== "",
    change: (patch) => setDraft((current) => ({ ...current, ...patch })),
    discard: () => setDraft(baseline),
    load: (version) => setDraft(editable(version)),
    publish,
  };
}
