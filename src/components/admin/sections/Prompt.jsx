"use client";

import { useEffect, useRef, useState } from "react";

import { formatDay } from "@/lib/adminDrafts";
import { GUARDRAILS } from "@/lib/assistant/guardrails";
import { ASSISTANT_HISTORY_SIZE, ASSISTANT_LIMITS } from "@/lib/assistant/limits";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import PromptAssistant from "../PromptAssistant";
import TestConsole from "../TestConsole";
import { BUILT_IN_PROMPT } from "../usePromptDraft";
import Button from "../ui/Button";
import { Switch } from "../ui/Field";
import { useFeedback } from "../ui/Feedback";
import { Loadable, Note, PageHeader, SaveBar } from "../ui/Page";
import Tabs from "../ui/Tabs";
import Tape from "../ui/Tape";

const PANEL_ID = "prompt-panel";
const number = (value) => value.toLocaleString("en");

/** The assistant's prompt: edit it by hand or with the AI, try the draft, publish it, or bring an old version back. */
export default function Prompt({ assistant }) {
  const { lang, t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const [tab, setTab] = useState("edit"); // edit | history | rules
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(null); // { text, previous }: the last change made with the AI, which can be undone
  const [highlight, setHighlight] = useState(null); // { text, start, end }: where that change went
  const editorRef = useRef(null);
  const backdropRef = useRef(null);

  const { draft, live, history, isDirty, isTooLong, isPublishing, status, change } = assistant;
  const texts = t.prompt;
  const visibleHighlight = tab === "edit" && highlight?.text === draft.prompt ? highlight : null;

  const publish = async () => {
    setError("");
    try {
      const { version, refreshed } = await assistant.publish();
      setApplied(null);
      toast(format(refreshed ? texts.published : texts.publishedSoon, { version }));
    } catch (failure) {
      console.error("Publishing the prompt failed:", failure);
      setError(errorText(failure, { document: "assistant" }));
    }
  };

  // A change approved in the smart editor: put it in the draft and show where it went.
  const applyAssist = (text, { range, label, isNew }) => {
    setApplied({ text: format(isNew ? texts.appliedNew : texts.applied, { label }), previous: draft.prompt });
    setHighlight(range ? { text, ...range } : null);
    change({ prompt: text });
  };

  const undoAssist = () => {
    change({ prompt: applied.previous });
    setApplied(null);
    setHighlight(null);
    toast(texts.undone);
  };

  const discard = () => {
    assistant.discard();
    setApplied(null);
    setError("");
  };

  const load = async (version, message) => {
    const { replaceTitle: title, replaceText: text, replaceAction: action } = texts;
    if (isDirty && !(await confirm({ title, text, action }))) return;
    assistant.load(version);
    setApplied(null);
    setTab("edit");
    toast(message);
  };

  // Scroll the editor to the highlighted change.
  useEffect(() => {
    const textarea = editorRef.current;
    const mark = backdropRef.current?.querySelector("mark");
    if (!visibleHighlight || !textarea || !mark) return;
    textarea.scrollTop = Math.max(0, mark.offsetTop - 64);
    backdropRef.current.scrollTop = textarea.scrollTop;
    textarea.scrollIntoView({ block: "nearest" });
  }, [visibleHighlight]);

  // The backdrop's text must sit exactly under the editor's.
  const sheetClass = "whitespace-pre-wrap break-words rounded-md border p-4 font-mono text-sm leading-relaxed [scrollbar-gutter:stable]";

  return (
    <>
      <PageHeader title={texts.title} lead={texts.lead}>
        {status !== "loading" && (
          <span className="text-sm text-soft">
            {live ? `${format(texts.live, { version: live.version })} ${format(texts.liveSince, { date: formatDay(live.updatedAt, lang, { time: true }) })}` : texts.liveDefault}
          </span>
        )}
      </PageHeader>

      <Loadable status={status === "loading" ? "loading" : "ready"} rows={5}>
        {status === "error" && <Note className="mb-4">{texts.loadFailed}</Note>}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
          <div className="min-w-0">
            <Tabs
              panelId={PANEL_ID}
              label={texts.tabs.label}
              tabs={[
                { id: "edit", label: texts.tabs.edit },
                { id: "history", label: `${texts.tabs.history} (${history.length})` },
                { id: "rules", label: texts.tabs.rules },
              ]}
              value={tab}
              onChange={setTab}
              className="mb-4 bg-paper"
            />

            <div id={PANEL_ID} role="tabpanel" aria-label={texts.tabs[tab]} className="rounded-lg border border-rule bg-paper p-4 sm:p-6">
              {/* Kept while another tab is open, so a half-written note isn't lost. */}
              <div hidden={tab !== "edit"}>
                <PromptAssistant prompt={draft.prompt} disabled={isPublishing} onApply={applyAssist} />

                {applied && (
                  <Note tone="ai" className="mt-3">
                    <span role="status">{applied.text}</span>{" "}
                    <button type="button" onClick={undoAssist} className="font-medium underline underline-offset-2">
                      {t.common.undo}
                    </button>
                  </Note>
                )}

                {/* A copy of the text sits behind the transparent editor and paints the highlight. */}
                <div className="relative mt-4">
                  {visibleHighlight && (
                    <div ref={backdropRef} aria-hidden="true" dir="auto" className={`${sheetClass} pointer-events-none absolute inset-0 overflow-hidden border-transparent text-transparent [unicode-bidi:plaintext]`}>
                      {visibleHighlight.text.slice(0, visibleHighlight.start)}
                      <mark className="rounded-sm bg-spike/35 text-transparent">{visibleHighlight.text.slice(visibleHighlight.start, visibleHighlight.end)}</mark>
                      {visibleHighlight.text.slice(visibleHighlight.end)}
                      {"\n"}
                    </div>
                  )}
                  <textarea
                    ref={editorRef}
                    aria-label={texts.field}
                    value={draft.prompt}
                    onChange={(event) => {
                      setHighlight(null);
                      change({ prompt: event.target.value });
                    }}
                    onScroll={(event) => {
                      if (backdropRef.current) backdropRef.current.scrollTop = event.currentTarget.scrollTop;
                    }}
                    dir="auto"
                    spellCheck={false}
                    className={`${sheetClass} relative block h-[28rem] w-full resize-y border-edge bg-transparent hover:border-ink`}
                  />
                </div>
                <p className={`mt-1.5 text-end text-xs tabular-nums ${isTooLong ? "font-medium text-danger" : "text-soft"}`}>
                  {format(texts.count, { count: number(draft.prompt.length), max: number(ASSISTANT_LIMITS.maxPromptChars) })}
                </p>

                <div className="mt-4 grid gap-4 border-t border-rule pt-5 sm:grid-cols-2">
                  <Switch label={texts.useProjects} hint={texts.useProjectsHint} checked={draft.includeProjects} onChange={(includeProjects) => change({ includeProjects })} />
                  <Switch label={texts.useCv} hint={texts.useCvHint} checked={draft.includeCv} onChange={(includeCv) => change({ includeCv })} />
                </div>
              </div>

              {tab === "history" && (
                <>
                  <p className="text-sm leading-6 text-soft">{history.length > 0 ? format(texts.historyText, { max: ASSISTANT_HISTORY_SIZE }) : texts.historyEmpty}</p>
                  {history.length > 0 && (
                    <ul className="mt-4 divide-y divide-rule border-t border-rule">
                      {history.map((entry) => (
                        <li key={`${entry.version}-${entry.savedAt}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                          <div className="min-w-0 flex-1 basis-60">
                            <p className="text-sm font-medium">
                              {format(texts.historyEntry, { version: entry.version })}
                              {entry.version === live?.version && <span className="ms-2 rounded-sm bg-good px-1.5 text-xs font-normal leading-5 text-paper">{texts.current}</span>}
                            </p>
                            <p className="mt-0.5 break-words text-xs leading-5 text-soft">
                              {formatDay(entry.savedAt, lang, { time: true })} · {format(texts.historyMeta, { count: number(entry.prompt?.length ?? 0), author: entry.savedBy })}
                            </p>
                          </div>
                          <Button size="sm" onClick={() => load(entry, format(texts.loaded, { version: entry.version }))} disabled={isPublishing}>
                            {texts.historyLoad}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {tab === "rules" && (
                <>
                  <p className="text-sm leading-6 text-soft">{texts.rulesText}</p>
                  <pre dir="auto" className="mt-4 whitespace-pre-wrap break-words rounded-md bg-floor p-4 font-mono text-xs leading-relaxed">
                    {GUARDRAILS}
                  </pre>
                </>
              )}
            </div>
          </div>

          <div className="min-w-0 xl:sticky xl:top-8">
            <TestConsole draft={draft} />
          </div>
        </div>

        <SaveBar note={isDirty && <Tape>{texts.dirty}</Tape>}>
          <Button look="primary" onClick={publish} disabled={!assistant.canPublish} busy={isPublishing}>
            {isPublishing ? texts.publishing : texts.publish}
          </Button>
          <Button look="quiet" onClick={discard} disabled={!isDirty || isPublishing}>
            {t.common.discard}
          </Button>
          <Button look="quiet" onClick={() => load(BUILT_IN_PROMPT, texts.loadedDefault)} disabled={isPublishing}>
            {texts.reset}
          </Button>
          {error && <Note className="order-last basis-full">{error}</Note>}
        </SaveBar>
      </Loadable>
    </>
  );
}
