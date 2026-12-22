"use client";

import { useCallback, useEffect, useState } from "react";

import { LOADERS, NO_LINKS, saveLinks } from "@/lib/adminContent";
import { logDraft, sameValue } from "@/lib/adminDrafts";

const PARTS = Object.keys(LOADERS);
const EMPTY = { messages: [], logs: [], skills: [], projects: [], links: NO_LINKS, cv: null };

/**
 * Everything the dashboard edits except the assistant: `data` and `status`
 * ("loading", "ready" or "error") for each part. `reload(part)` reads one
 * again, `retry(part)` does so showing that it is loading, and `set(part, value)` keeps the screen in step after a save.
 */
export function useSiteContent() {
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState(() => Object.fromEntries(PARTS.map((part) => [part, "loading"])));

  const set = useCallback((part, value) => {
    setData((current) => ({ ...current, [part]: typeof value === "function" ? value(current[part]) : value }));
  }, []);

  const read = useCallback(
    (part) => {
      const mark = (result) => setStatus((current) => ({ ...current, [part]: result }));
      return LOADERS[part]().then(
        (value) => {
          set(part, value);
          mark("ready");
        },
        (error) => {
          console.error(`Loading ${part} failed:`, error);
          mark("error");
        }
      );
    },
    [set]
  );

  useEffect(() => {
    PARTS.forEach(read);
  }, [read]);

  const reload = useCallback((part) => read(part), [read]);
  const retry = useCallback(
    (part) => {
      setStatus((current) => ({ ...current, [part]: "loading" }));
      return read(part);
    },
    [read]
  );

  return { data, status, set, reload, retry };
}

/** The log open in the editor, if any. It lives here so it survives a look at another section. */
export function useLogEditor() {
  const [state, setState] = useState(null); // { id, initial, draft }

  return {
    id: state?.id ?? null,
    draft: state?.draft ?? null,
    isDirty: Boolean(state) && !sameValue(state.draft, state.initial),
    open: (log) => {
      const draft = logDraft(log);
      setState({ id: log?.id ?? null, initial: draft, draft });
    },
    change: (patch) => setState((current) => current && { ...current, draft: { ...current.draft, ...(typeof patch === "function" ? patch(current.draft) : patch) } }),
    close: () => setState(null),
  };
}

/** The contact links as edited; `saved` is what the site has. */
export function useLinksDraft(saved, setSaved) {
  const [draft, setDraft] = useState(null); // null: nothing changed
  const value = draft ?? saved;

  return {
    value,
    isDirty: draft !== null && !sameValue(draft, saved),
    change: (patch) => setDraft({ ...value, ...patch }),
    discard: () => setDraft(null),
    save: async () => {
      await saveLinks(value);
      setSaved(value);
      setDraft(null);
    },
  };
}
