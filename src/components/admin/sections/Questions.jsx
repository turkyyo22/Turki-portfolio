"use client";

import { useState } from "react";

import CoreBot from "@/components/assistant/CoreBot";
import { OTHER_LANG } from "@/lib/content/bilingual";
import { localizeQuestions, QUESTION_LIMITS, QUESTION_LISTS } from "@/lib/content/questions";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import { SITE_TEXTS } from "../siteTexts";
import BilingualField from "../translator/BilingualField";
import TranslateButton from "../translator/TranslateButton";
import { useTranslator } from "../translator/useTranslator";
import Button, { IconButton } from "../ui/Button";
import { useFeedback } from "../ui/Feedback";
import { EmptyState, Loadable, Note, PageHeader, SaveBar } from "../ui/Page";
import Stage from "../ui/Stage";
import Tabs from "../ui/Tabs";
import Tape from "../ui/Tape";

const PANEL_ID = "question-list";
const SHOWN = 3; // the card and the chat show this many at a time
const newId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `q-${Date.now()}`);
const hasText = (value) => value.trim() !== "";

// Items written in one language only, as one translation request per direction.
function missingJobs(list) {
  const jobs = {};
  list.forEach((item, index) => {
    for (const lang of ["ar", "en"]) {
      const from = OTHER_LANG[lang];
      if (!hasText(item[lang]) && hasText(item[from])) {
        jobs[lang] ??= { from, to: lang, fields: {} };
        jobs[lang].fields[`q${index}`] = item[from];
      }
    }
  });
  return Object.values(jobs);
}

/** The AI card, or the start of the chat, with the questions as they are now. */
function QuestionsPreview({ list, items, builtIn }) {
  const { lang: uiLang, t } = useAdminText();
  const [lang, setLang] = useState(uiLang);
  const [start, setStart] = useState(0);
  const { hero, assistant } = SITE_TEXTS[lang];
  const questions = localizeQuestions(items, lang) ?? localizeQuestions(builtIn, lang) ?? [];
  const from = start < questions.length ? start : 0;

  return (
    <Stage title={t.questions.preview} lang={lang} onLangChange={setLang}>
      <div className="p-5">
        <div className="flex items-start gap-3">
          <CoreBot size={44} />
          {list === "card" ? (
            <div>
              <p className="font-bold text-white">{hero.aiCard.title}</p>
              <p className="mt-0.5 text-sm leading-6 text-muted">{hero.aiCard.subtitle}</p>
            </div>
          ) : (
            <p className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm leading-6 text-white/90">{assistant.greeting}</p>
          )}
        </div>
        <ul className="mt-4 space-y-2">
          {questions.slice(from, from + SHOWN).map((question) => (
            <li key={question} className="backstage-in rounded-xl border border-cyan/25 bg-cyan/5 px-4 py-2.5 text-sm leading-6 text-white/90">
              {question}
            </li>
          ))}
        </ul>
        {questions.length > SHOWN && (
          <button type="button" onClick={() => setStart(from + SHOWN)} className="mt-3 min-h-8 text-xs text-cyan underline-offset-4 hover:underline">
            {hero.aiCard.more}
          </button>
        )}
      </div>
    </Stage>
  );
}

const focusFirstField = (row) => row?.querySelector("textarea")?.focus();

/** The suggested questions on the AI card and in the chat, in both languages. */
export default function Questions({ questions, builtIn }) {
  const { t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const [list, setList] = useState("card");
  const [addedId, setAddedId] = useState(null); // the question just added: ready to type in
  const [error, setError] = useState("");
  const { translate, busy, error: translateError } = useTranslator();

  const { draft, status, isDirty, isSaving, changeList } = questions;
  const items = draft[list];
  const isMissingText = missingJobs(items).length > 0;

  const changeItem = (index, lang, text) => changeList(list, (current) => current.map((item, i) => (i === index ? { ...item, [lang]: text } : item)));
  const moveItem = (index, step) =>
    changeList(list, (current) => {
      const target = index + step;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  const removeItem = (index) => changeList(list, (current) => current.filter((_, i) => i !== index));
  const addItem = () => {
    const id = newId();
    setAddedId(id);
    changeList(list, (current) => (current.length >= QUESTION_LIMITS[list] ? current : [...current, { id, en: "", ar: "" }]));
  };

  // Fills every question in the selected list that has only one language
  // (at most one request per direction).
  const translateMissing = async () => {
    setError("");
    const name = list;
    const snapshot = draft[name];
    const updates = {}; // item id -> { lang: text }
    for (const job of missingJobs(snapshot)) {
      const result = await translate({ from: job.from, to: job.to, context: "question", fields: job.fields });
      if (!result) return;
      for (const [key, text] of Object.entries(result)) {
        const item = snapshot[Number(key.slice(1))];
        if (item && text) updates[item.id] = { ...updates[item.id], [job.to]: text.slice(0, QUESTION_LIMITS.chars) };
      }
    }
    // Applied by id, and only to sides that are still empty, so edits made meanwhile are kept.
    changeList(name, (current) =>
      current.map((item) => {
        const patch = updates[item.id];
        if (!patch) return item;
        const next = { ...item };
        for (const [lang, text] of Object.entries(patch)) if (!hasText(next[lang])) next[lang] = text;
        return next;
      })
    );
  };

  const save = async () => {
    setError("");
    for (const name of QUESTION_LISTS) {
      const index = draft[name].findIndex((item) => hasText(item.ar) !== hasText(item.en));
      if (index < 0) continue;
      setList(name);
      setError(format(t.questions.oneLanguage, { number: index + 1, list: t.questions.lists[name].name }));
      return;
    }
    try {
      const isLive = await questions.save();
      toast(isLive ? t.questions.saved : t.questions.savedSoon);
    } catch (failure) {
      console.error("Saving the questions failed:", failure);
      setError(errorText(failure, { document: "questions" }));
    }
  };

  const loadBuiltIn = async () => {
    const { resetTitle: title, resetText: text, resetAction: action } = t.questions;
    if (isDirty && !(await confirm({ title, text, action }))) return;
    questions.loadBuiltIn();
    toast(t.questions.resetDone);
  };

  return (
    <>
      <PageHeader title={t.questions.title} lead={t.questions.lead}>
        <span className="text-sm text-soft">{questions.isBuiltIn ? t.questions.liveDefault : t.questions.liveYours}</span>
      </PageHeader>

      <Loadable status={status === "loading" ? "loading" : "ready"} rows={5}>
        {status === "error" && <Note className="mb-4">{t.questions.loadFailed}</Note>}

        <div className="over-network mb-4 flex flex-wrap items-center gap-3">
          <Tabs
            panelId={PANEL_ID}
            label={t.questions.tabs}
            tabs={QUESTION_LISTS.map((name) => ({ id: name, label: `${t.questions.lists[name].name} (${draft[name].length})` }))}
            value={list}
            onChange={(name) => {
              setList(name);
              setAddedId(null);
            }}
            className="bg-paper"
          />
          <div className="ms-auto flex flex-wrap items-center gap-2">
            {isMissingText && (
              <TranslateButton size="md" busy={busy} onClick={translateMissing}>
                {t.questions.translateMissing}
              </TranslateButton>
            )}
            <Button icon="plus" onClick={addItem} disabled={items.length >= QUESTION_LIMITS[list]}>
              {t.questions.add}
            </Button>
          </div>
        </div>
        {translateError && <Note className="mb-4">{translateError}</Note>}

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div id={PANEL_ID} role="tabpanel" aria-label={t.questions.lists[list].name} className="min-w-0">
            <p className="over-network mb-4 text-sm leading-6 text-soft">
              {t.questions.lists[list].hint} {format(t.questions.limit, { max: QUESTION_LIMITS[list], chars: QUESTION_LIMITS.chars })}
            </p>
            {items.length === 0 ? (
              <EmptyState icon="questions">{t.questions.empty}</EmptyState>
            ) : (
              <ol className="divide-y divide-rule rounded-lg border border-rule bg-paper">
                {items.map((item, index) => (
                  <li key={item.id} ref={item.id === addedId ? focusFirstField : undefined} className="flex gap-3 p-3 max-sm:flex-wrap sm:items-start sm:p-4">
                    <span className="w-6 shrink-0 pt-2 text-center text-sm text-soft tabular-nums">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <BilingualField
                        label={format(t.questions.number, { number: index + 1 })}
                        hideLabel
                        grow
                        context="question"
                        value={{ ar: item.ar, en: item.en }}
                        onChange={(lang, text) => changeItem(index, lang, text)}
                        maxLength={QUESTION_LIMITS.chars}
                        placeholders={t.questions.placeholders}
                      />
                    </div>
                    <div className="flex shrink-0 max-sm:basis-full max-sm:justify-end">
                      <IconButton icon="up" label={t.questions.up} onClick={() => moveItem(index, -1)} disabled={index === 0} />
                      <IconButton icon="down" label={t.questions.down} onClick={() => moveItem(index, 1)} disabled={index === items.length - 1} />
                      <IconButton icon="delete" look="danger" label={t.common.delete} onClick={() => removeItem(index)} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="max-xl:max-w-md xl:sticky xl:top-8">
            <QuestionsPreview list={list} items={items} builtIn={builtIn[list]} />
          </div>
        </div>

        <SaveBar note={isDirty && <Tape>{t.questions.dirty}</Tape>}>
          <Button look="primary" onClick={save} disabled={!isDirty || busy} busy={isSaving}>
            {isSaving ? t.common.saving : t.questions.save}
          </Button>
          <Button
            look="quiet"
            onClick={() => {
              questions.discard();
              setError("");
            }}
            disabled={!isDirty || isSaving}
          >
            {t.common.discard}
          </Button>
          <Button look="quiet" onClick={loadBuiltIn} disabled={isSaving}>
            {t.questions.reset}
          </Button>
          {error && <Note className="order-last basis-full">{error}</Note>}
        </SaveBar>
      </Loadable>
    </>
  );
}
