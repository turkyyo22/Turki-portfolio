"use client";

import { useState } from "react";

import SkillIcon from "@/components/SkillIcon";
import { deleteSkill, saveSkill } from "@/lib/adminContent";
import { skillDraft, splitItems } from "@/lib/adminDrafts";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import BilingualField from "../translator/BilingualField";
import Button, { IconButton } from "../ui/Button";
import Field, { inputClass } from "../ui/Field";
import { useFeedback } from "../ui/Feedback";
import Modal from "../ui/Modal";
import { EmptyState, Loadable, Note, PageHeader } from "../ui/Page";
import { useFormSheet } from "../ui/useFormSheet";

function Chips({ items }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-center gap-1.5 rounded border border-rule bg-floor/60 px-2 py-1 text-xs">
          <SkillIcon name={item} className="h-4 w-4 !text-soft" />
          <bdi>{item}</bdi>
        </li>
      ))}
    </ul>
  );
}

/** The skill groups shown in the site's Tech Stack. */
export default function Skills({ content }) {
  const { lang, t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const form = useFormSheet();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const skills = content.data.skills;
  const nameOf = (skill) => (lang === "ar" ? skill.arTitle : skill.enTitle) || skill.enTitle || skill.arTitle;

  const open = (skill) => {
    setError("");
    form.open(skillDraft(skill, skills.length + 1), skill?.id);
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await saveSkill(form.draft, form.id);
      await content.reload("skills");
      form.close();
      toast(t.skills.saved);
    } catch (failure) {
      console.error("Saving the category failed:", failure);
      setError(errorText(failure, { document: "skills" }));
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (skill) => {
    const title = format(t.skills.confirmDelete, { name: nameOf(skill) });
    if (!(await confirm({ title, text: t.skills.confirmDeleteText, action: t.common.delete, danger: true }))) return;
    try {
      await deleteSkill(skill.id);
      content.set("skills", (current) => current.filter((item) => item.id !== skill.id));
      toast(t.skills.deleted);
    } catch (failure) {
      console.error("Deleting the category failed:", failure);
      toast(t.skills.deleteFailed, "danger");
    }
  };

  return (
    <>
      <PageHeader title={t.skills.title} lead={t.skills.lead}>
        {content.status.skills === "ready" && (
          <Button look="primary" icon="plus" onClick={() => open(null)}>
            {t.skills.add}
          </Button>
        )}
      </PageHeader>

      <Loadable status={content.status.skills} onReload={() => content.retry("skills")}>
        {skills.length === 0 ? (
          <EmptyState icon="skills">{t.skills.empty}</EmptyState>
        ) : (
          <ol className="grid gap-4 md:grid-cols-2">
            {skills.map((skill) => (
              <li key={skill.id} className="rounded-lg border border-rule bg-paper p-4 sm:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <span className="mt-0.5 min-w-7 rounded bg-floor px-1.5 text-center text-sm leading-6 tabular-nums">{skill.order}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold leading-7">
                      <bdi>{nameOf(skill)}</bdi>
                    </h2>
                    <p className="text-xs text-soft">{format(t.skills.count, { count: skill.items?.length || 0 })}</p>
                  </div>
                  <div className="-me-2 -mt-1 flex">
                    <IconButton icon="edit" label={`${t.common.edit}: ${nameOf(skill)}`} onClick={() => open(skill)} />
                    <IconButton icon="delete" look="danger" label={`${t.common.delete}: ${nameOf(skill)}`} onClick={() => remove(skill)} />
                  </div>
                </div>
                <Chips items={skill.items ?? []} />
              </li>
            ))}
          </ol>
        )}
      </Loadable>

      <Modal look="sheet" open={form.isOpen} onClose={form.requestClose} title={form.id ? t.skills.editTitle : t.skills.newTitle}>
        {form.draft && (
          <form onSubmit={save} className="space-y-6 p-5">
            <BilingualField
              label={t.skills.name}
              context="skill"
              value={{ ar: form.draft.arTitle, en: form.draft.enTitle }}
              onChange={(key, text) => form.change({ [key === "ar" ? "arTitle" : "enTitle"]: text })}
              placeholders={t.skills.namePlaceholders}
              maxLength={80}
              required
            />
            <Field label={t.skills.items} hint={t.skills.itemsHint}>
              {(field) => (
                <textarea {...field} dir="auto" required value={form.draft.itemsStr} onChange={(event) => form.change({ itemsStr: event.target.value })} className={`${inputClass} min-h-28`} />
              )}
            </Field>
            <Chips items={splitItems(form.draft.itemsStr)} />
            <Field label={t.skills.order} hint={t.skills.orderHint}>
              {(field) => (
                <input {...field} type="number" required value={form.draft.order} onChange={(event) => form.change({ order: event.target.value })} className={`${inputClass} !w-28`} />
              )}
            </Field>
            {error && <Note>{error}</Note>}
            <Button type="submit" look="primary" busy={isSaving} className="w-full">
              {isSaving ? t.common.saving : t.skills.save}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
