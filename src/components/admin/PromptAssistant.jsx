"use client";

import { useEffect, useRef, useState } from "react";

import { planPromptEdit } from "@/lib/adminApi";
import { ASSISTANT_LIMITS } from "@/lib/assistant/limits";
import { applyPromptEdit, parsePrompt, sectionBody } from "@/lib/assistant/promptSections";
import { format } from "@/lib/i18n";
import { useAdminText } from "./AdminText";
import Button from "./ui/Button";
import Field, { inputClass, Switch } from "./ui/Field";
import { Note } from "./ui/Page";
import Tabs from "./ui/Tabs";

const MODE_PANEL = "prompt-edit-mode";
const toLines = (text) => text.replace(/\r\n?/g, "\n").split("\n");
const onCtrlEnter = (run) => (event) => {
  if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
  event.preventDefault();
  run();
};

/**
 * "Add info" and "Edit a section" for the assistant prompt.
 * The AI suggests a change to one section, you see exactly what will change,
 * and only "Apply" puts it in the draft (it goes live when you publish).
 */
export default function PromptAssistant({ prompt, disabled = false, onApply }) {
  const { t, errorText } = useAdminText();
  const [panel, setPanel] = useState(null); // null | "add" | "edit"
  const [note, setNote] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [editMode, setEditMode] = useState("change"); // change | direct
  const [change, setChange] = useState("");
  const [direct, setDirect] = useState(null); // null until edited: shows the section's current text
  const [polish, setPolish] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [proposal, setProposal] = useState(null); // { snapshot, plan, result, note, edited }
  const running = useRef(null);
  const texts = t.assist;

  useEffect(() => () => running.current?.abort(), []);

  const parsed = parsePrompt(prompt);
  const sections = parsed.sections;
  const selected = sections.find((section) => section.id === sectionId) || sections.find((section) => !section.isIntro) || sections[0];
  const currentBody = selected ? sectionBody(parsed, selected) : "";

  const clearProposal = () => {
    setProposal(null);
    setError("");
  };

  const open = (next) => {
    running.current?.abort();
    setPanel((current) => (current === next ? null : next));
    clearProposal();
  };

  const propose = (snapshot, plan, sourceNote) => {
    const result = applyPromptEdit(snapshot, plan);
    if (!result.ok) {
      setError(texts.errors.notApplied);
      return;
    }
    if (!result.unchanged && result.text === snapshot) {
      setError(texts.errors.noChange);
      return;
    }
    setProposal({ snapshot, plan, result, note: sourceNote, edited: null });
  };

  const askAi = async (request) => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const snapshot = prompt;
    setBusy(true);
    clearProposal();
    try {
      const plan = await planPromptEdit({ ...request, prompt: snapshot, signal: controller.signal });
      propose(snapshot, plan, request.note);
    } catch (failure) {
      if (failure?.name !== "AbortError") setError(errorText(failure));
    } finally {
      if (running.current === controller) {
        running.current = null;
        setBusy(false);
      }
    }
  };

  const findPlace = () => {
    if (note.trim()) askAi({ mode: "add", note });
  };

  const changeSection = (action) => {
    if (!change.trim() || !selected) return;
    if (polish) {
      askAi({ mode: "section", note: change, sectionId: selected.id, action });
      return;
    }
    clearProposal();
    const plan = { action: "edit", sectionId: selected.id, newLines: toLines(change.trim()) };
    propose(prompt, action === "replace" ? { ...plan, replaceAll: true } : { ...plan, replaceLines: [] }, change);
  };

  const previewDirect = () => {
    if (!selected || direct === null) return;
    clearProposal();
    propose(prompt, { action: "edit", sectionId: selected.id, replaceAll: true, newLines: toLines(direct) }, "");
  };

  const apply = () => {
    if (!proposal || proposal.result.unchanged) return;
    if (prompt !== proposal.snapshot) {
      setError(texts.errors.stale);
      return;
    }
    const result = proposal.edited === null ? proposal.result : applyPromptEdit(proposal.snapshot, { ...proposal.plan, newLines: toLines(proposal.edited) });
    if (!result.ok) {
      setError(texts.errors.notApplied);
      return;
    }
    onApply(result.text, { range: result.range, label: result.section.label, isNew: result.section.isNew });
    setProposal(null);
    setNote("");
    setChange("");
    setDirect(null);
    setPanel(null);
  };

  const moveTo = (targetId) => {
    if (!targetId || !proposal?.note) return;
    askAi({ mode: "section", note: proposal.note, sectionId: targetId, action: "add" });
  };

  const aiLook = polish ? { look: "ai", icon: "ai" } : {};
  const count = format(t.prompt.count, { count: note.length.toLocaleString("en"), max: ASSISTANT_LIMITS.maxAssistNoteChars.toLocaleString("en") });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button icon="plus" aria-expanded={panel === "add"} disabled={disabled} onClick={() => open("add")} className={panel === "add" ? "!border-ink bg-floor" : ""}>
          {texts.add}
        </Button>
        <Button icon="edit" aria-expanded={panel === "edit"} disabled={disabled} onClick={() => open("edit")} className={panel === "edit" ? "!border-ink bg-floor" : ""}>
          {texts.edit}
        </Button>
        <span className="text-xs leading-5 text-soft">{texts.hint}</span>
      </div>

      {panel === "add" && (
        <div className="backstage-in rounded-md bg-floor p-4">
          <Field label={texts.addTitle} hint={texts.addHint}>
            {(field) => (
              <textarea
                {...field}
                dir="auto"
                value={note}
                maxLength={ASSISTANT_LIMITS.maxAssistNoteChars}
                onChange={(event) => setNote(event.target.value)}
                onKeyDown={onCtrlEnter(findPlace)}
                placeholder={texts.addPlaceholder}
                className={`${inputClass} min-h-24`}
              />
            )}
          </Field>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-soft">
              {count} · <bdi>Ctrl+Enter</bdi>
            </span>
            <Button look="ai" icon="ai" busy={busy} disabled={!note.trim()} onClick={findPlace}>
              {busy ? texts.thinking : texts.find}
            </Button>
          </div>
        </div>
      )}

      {panel === "edit" && selected && (
        <div className="backstage-in space-y-4 rounded-md bg-floor p-4">
          <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field label={texts.section}>
              {(field) => (
                <select
                  {...field}
                  dir="auto"
                  value={selected.id}
                  onChange={(event) => {
                    setSectionId(event.target.value);
                    setDirect(null);
                    clearProposal();
                  }}
                  className={inputClass}
                >
                  {sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Tabs
              panelId={MODE_PANEL}
              label={texts.modes.label}
              tabs={[
                { id: "change", label: texts.modes.change },
                { id: "direct", label: texts.modes.direct },
              ]}
              value={editMode}
              onChange={(mode) => {
                setEditMode(mode);
                clearProposal();
              }}
              className="justify-self-start bg-paper"
            />
          </div>

          <div id={MODE_PANEL} role="tabpanel" aria-label={texts.modes[editMode]}>
            {editMode === "change" ? (
              <div className="space-y-4">
                <details className="rounded-md border border-rule bg-paper px-3 py-2">
                  <summary className="cursor-pointer text-sm">{texts.currentText}</summary>
                  <pre dir="auto" className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-soft">
                    {currentBody || texts.emptySection}
                  </pre>
                </details>
                <Field label={texts.change}>
                  {(field) => (
                    <textarea
                      {...field}
                      dir="auto"
                      value={change}
                      maxLength={ASSISTANT_LIMITS.maxAssistNoteChars}
                      onChange={(event) => setChange(event.target.value)}
                      onKeyDown={onCtrlEnter(() => changeSection("add"))}
                      placeholder={texts.changePlaceholder}
                      className={`${inputClass} min-h-24`}
                    />
                  )}
                </Field>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <Switch label={texts.polish} hint={texts.polishHint} checked={polish} onChange={setPolish} />
                  <div className="flex flex-wrap gap-2">
                    <Button {...aiLook} busy={busy} disabled={!change.trim()} onClick={() => changeSection("add")}>
                      {busy ? texts.thinking : texts.addTo}
                    </Button>
                    <Button {...aiLook} disabled={busy || !change.trim()} onClick={() => changeSection("replace")}>
                      {texts.replaceIt}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <textarea
                  aria-label={format(texts.directLabel, { label: selected.label })}
                  dir="auto"
                  value={direct ?? currentBody}
                  onChange={(event) => setDirect(event.target.value)}
                  spellCheck={false}
                  className={`${inputClass} min-h-48 font-mono !text-sm`}
                />
                <div className="mt-3 flex justify-end">
                  <Button onClick={previewDirect} disabled={direct === null || direct === currentBody}>
                    {texts.previewDirect}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {error && <Note>{error}</Note>}

      {proposal && (
        <ProposalCard
          proposal={proposal}
          sections={sections}
          busy={busy}
          onEdit={(edited) => setProposal((current) => ({ ...current, edited }))}
          onApply={apply}
          onMove={moveTo}
          onCancel={clearProposal}
        />
      )}
    </div>
  );
}

function proposalTitle(result, texts) {
  const label = result.section?.label;
  if (result.unchanged) return label ? format(texts.coveredIn, { label }) : texts.covered;
  if (result.section.isNew) return format(texts.newSection, { label });
  return format(result.removed.length > 0 ? texts.willChange : texts.willAdd, { label });
}

/** What the AI (or you) suggested: where it goes and exactly which lines change. */
function ProposalCard({ proposal, sections, busy, onEdit, onApply, onMove, onCancel }) {
  const { t } = useAdminText();
  const texts = t.assist;
  const { result, plan, note, edited } = proposal;
  const canMove = Boolean(note) && !result.section?.isNew;
  const lineClass = "flex gap-2 whitespace-pre-wrap break-words px-3 py-1";

  return (
    <div role="region" aria-label={texts.suggestion} className="backstage-in rounded-md border border-ink p-4">
      <p className="font-semibold">{proposalTitle(result, texts)}</p>
      {plan.explanation && (
        <p className="mt-1 text-sm leading-6 text-soft" dir="auto">
          {plan.explanation}
        </p>
      )}

      {!result.unchanged && (
        <div className="mt-3 overflow-hidden rounded border border-rule font-mono text-xs leading-relaxed">
          {result.removed.map((line, index) => (
            <p key={`r${index}`} dir="auto" className={`${lineClass} bg-danger/10 text-danger`}>
              <span aria-hidden="true" className="select-none">−</span>
              <span className="min-w-0 line-through">{line || " "}</span>
            </p>
          ))}
          {edited === null ? (
            result.added.map((line, index) => (
              <p key={`a${index}`} dir="auto" className={`${lineClass} bg-good/10`}>
                <span aria-hidden="true" className="select-none text-good">+</span>
                <span className="min-w-0">{line || " "}</span>
              </p>
            ))
          ) : (
            <textarea aria-label={texts.editLabel} dir="auto" value={edited} onChange={(event) => onEdit(event.target.value)} className="block h-32 w-full resize-y bg-good/10 p-3 -outline-offset-2" />
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!result.unchanged && (
          <Button look="primary" onClick={onApply} disabled={busy}>
            {texts.apply}
          </Button>
        )}
        {!result.unchanged && edited === null && <Button onClick={() => onEdit(result.added.join("\n"))}>{texts.editText}</Button>}
        {canMove && (
          <select
            aria-label={result.unchanged ? texts.addAnyway : texts.moveTo}
            value=""
            disabled={busy}
            onChange={(event) => onMove(event.target.value)}
            className="min-h-10 max-w-full rounded-md border border-edge bg-paper px-3 text-sm hover:border-ink"
          >
            <option value="">{result.unchanged ? texts.addAnyway : texts.moveTo}</option>
            {sections
              .filter((section) => section.id !== result.section?.id)
              .map((section) => (
                <option key={section.id} value={section.id}>
                  {section.label}
                </option>
              ))}
          </select>
        )}
        <Button look="quiet" onClick={onCancel}>
          {result.unchanged ? t.common.close : t.common.cancel}
        </Button>
      </div>
    </div>
  );
}
