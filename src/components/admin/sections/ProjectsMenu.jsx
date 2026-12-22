"use client";

import { useState } from "react";

import { saveProjects } from "@/lib/adminContent";
import { PROGRESS_STEPS, projectDraft, projectIsLinked, projectProblem, snapProgress, withProject } from "@/lib/adminDrafts";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import BilingualField from "../translator/BilingualField";
import Button, { IconButton } from "../ui/Button";
import Field, { inputClass } from "../ui/Field";
import { useFeedback } from "../ui/Feedback";
import Modal from "../ui/Modal";
import { EmptyState, Loadable, Note, PageHeader } from "../ui/Page";
import { useFormSheet } from "../ui/useFormSheet";

/** The projects listed in the site's top bar, with how far along each one is. */
export default function ProjectsMenu({ content }) {
  const { lang, t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const form = useFormSheet();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const { projects, logs } = content.data;
  const nameOf = (project) => (lang === "ar" ? project.arName : project.enName) || project.enName || project.arName;
  const reasonFor = (failure) => errorText(failure, { document: "projects" });

  const open = (project) => {
    setError("");
    form.open(projectDraft(project), project?.id);
  };

  const save = async (event) => {
    event.preventDefault();
    const problem = projectProblem(form.draft, projects, form.id);
    if (problem) {
      setError(t.projects.errors[problem]);
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      content.set("projects", await saveProjects(withProject(projects, form.draft, form.id)));
      form.close();
      toast(t.projects.saved);
    } catch (failure) {
      console.error("Saving the project failed:", failure);
      setError(reasonFor(failure));
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (project) => {
    const title = format(t.projects.confirmDelete, { name: nameOf(project) });
    if (!(await confirm({ title, text: t.projects.confirmDeleteText, action: t.common.delete, danger: true }))) return;
    try {
      content.set("projects", await saveProjects(projects.filter((item) => item.id !== project.id)));
      toast(t.projects.deleted);
    } catch (failure) {
      console.error("Deleting the project failed:", failure);
      toast(format(t.projects.deleteFailed, { reason: reasonFor(failure) }), "danger");
    }
  };

  const progress = form.draft ? snapProgress(form.draft.progress) : 0;
  const canEdit = content.status.projects === "ready";

  return (
    <>
      <PageHeader title={t.projects.title} lead={t.projects.lead}>
        {canEdit && (
          <Button look="primary" icon="plus" onClick={() => open(null)}>
            {t.projects.add}
          </Button>
        )}
      </PageHeader>

      <Loadable status={content.status.projects} onReload={() => content.retry("projects")}>
        {projects.length === 0 ? (
          <EmptyState icon="projects">{t.projects.empty}</EmptyState>
        ) : (
          <ol className="divide-y divide-rule rounded-lg border border-rule bg-paper">
            {projects.map((project) => (
              <li key={project.id} className="flex items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
                <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:items-center sm:gap-6">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      <bdi>{nameOf(project)}</bdi>
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs leading-5 text-soft">
                      {project.slug && <bdi>#{project.slug}</bdi>}
                      <span>{projectIsLinked(project, logs) ? t.projects.linked : t.projects.notLinked}</span>
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-3 sm:mt-0">
                    <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-sm bg-floor" aria-hidden="true">
                      <span className="block h-full bg-soft" style={{ width: `${project.progress}%` }} />
                    </span>
                    <span className="w-10 text-end text-sm tabular-nums">{project.progress}%</span>
                  </div>
                </div>
                <div className="flex">
                  <IconButton icon="edit" label={`${t.common.edit}: ${nameOf(project)}`} onClick={() => open(project)} />
                  <IconButton icon="delete" look="danger" label={`${t.common.delete}: ${nameOf(project)}`} onClick={() => remove(project)} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </Loadable>

      <Modal look="sheet" open={form.isOpen} onClose={form.requestClose} title={form.id ? t.projects.editTitle : t.projects.newTitle}>
        {form.draft && (
          <form onSubmit={save} className="space-y-6 p-5">
            <BilingualField
              label={t.projects.name}
              context="project"
              value={{ ar: form.draft.arName, en: form.draft.enName }}
              onChange={(key, text) => form.change({ [key === "ar" ? "arName" : "enName"]: text })}
              placeholders={t.projects.namePlaceholders}
              maxLength={80}
              required
            />
            <Field label={t.projects.progress}>
              {(field) => (
                <span className="flex items-center gap-4">
                  <input
                    {...field}
                    type="range"
                    min="0"
                    max={PROGRESS_STEPS.length - 1}
                    step="1"
                    value={PROGRESS_STEPS.indexOf(progress)}
                    aria-valuetext={`${progress}%`}
                    onChange={(event) => form.change({ progress: PROGRESS_STEPS[Number(event.target.value)] })}
                    className="backstage-slider min-w-0 flex-1"
                    style={{ "--filled": `${(PROGRESS_STEPS.indexOf(progress) / (PROGRESS_STEPS.length - 1)) * 100}%` }}
                  />
                  <span className="w-12 text-end text-lg font-semibold tabular-nums">{progress}%</span>
                </span>
              )}
            </Field>
            <Field label={t.projects.slug} hint={t.projects.slugHint} optional>
              {(field) => (
                <>
                  <input
                    {...field}
                    type="text"
                    dir="ltr"
                    list="log-tags"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={t.projects.slugPlaceholder}
                    value={form.draft.slug}
                    onChange={(event) => form.change({ slug: event.target.value })}
                    className={inputClass}
                  />
                  <datalist id="log-tags">
                    {logs.filter((log) => log.slug).map((log) => (
                      <option key={log.id} value={log.slug} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            {error && <Note>{error}</Note>}
            <Button type="submit" look="primary" busy={isSaving} className="w-full">
              {isSaving ? t.common.saving : t.projects.save}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
