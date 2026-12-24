"use client";

import { useState } from "react";

import ProjectImage from "@/components/projects/ProjectImage";
import { saveLog } from "@/lib/adminContent";
import { cityPreview, formatDay, logAsPost, logProblems, logTextFields } from "@/lib/adminDrafts";
import { withCover } from "@/lib/caseStudies";
import { bilingualGaps, translationJobs } from "@/lib/content/bilingual";
import { localizePost } from "@/lib/content/normalize";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import ExploreCityFields from "../ExploreCityFields";
import { SITE_TEXTS } from "../siteTexts";
import BilingualLogFields from "../translator/BilingualLogFields";
import MissingLanguageNotice from "../translator/MissingLanguageNotice";
import { useTranslator } from "../translator/useTranslator";
import Button from "../ui/Button";
import Field, { inputClass, Switch } from "../ui/Field";
import { useFeedback } from "../ui/Feedback";
import Icon from "../ui/Icon";
import { Note, PageHeader, Panel, SaveBar } from "../ui/Page";
import Stage from "../ui/Stage";
import Tape from "../ui/Tape";

const PROBLEM_FIELDS = ["slug", "githubUrl", "liveUrl"];

/** The log as its card on the home page, following every edit. */
function CardPreview({ draft }) {
  const { lang: uiLang, t } = useAdminText();
  const [lang, setLang] = useState(uiLang);
  const post = logAsPost(draft);
  const { title, description, content } = localizePost(post, lang);
  const dict = SITE_TEXTS[lang].projects;
  const image = draft.imagePreview || withCover(post).imageUrl;

  return (
    <Stage title={t.logEditor.preview} lang={lang} onLangChange={setLang}>
      <div className="p-4">
        <article className="overflow-hidden rounded-2xl border border-white/10 bg-glass">
          <div className="relative aspect-video border-b border-white/10 bg-black/40">
            <ProjectImage key={image} src={image} alt="" sizes="360px" unavailableLabel={dict.imageUnavailable} />
          </div>
          <div className="p-5">
            {draft.date && <span className="rounded-full border border-cyan/30 bg-cyan/5 px-3 py-1 text-xs text-cyan">{formatDay(draft.date, lang)}</span>}
            <p className={`mt-3 text-lg font-bold leading-snug ${title ? "text-white" : "text-white/50"}`}>{title || t.logEditor.previewEmptyTitle}</p>
            <p className={`mt-2 line-clamp-3 text-sm leading-relaxed ${description ? "text-muted" : "text-white/50"}`}>{description || t.logEditor.previewEmptyText}</p>
            {post.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[0.6875rem] text-white/70">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            {(post.githubUrl || post.liveUrl || (draft.isExpandable && content)) && (
              <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-white/75">
                {draft.isExpandable && content && <span>{dict.details}</span>}
                {post.githubUrl && <span>{dict.github}</span>}
                {post.liveUrl && <span>{dict.live}</span>}
              </p>
            )}
          </div>
        </article>
      </div>
    </Stage>
  );
}

/** The full-page editor for one log: its text, picture, details and place in the 3D city. */
export default function LogEditor({ content, editor }) {
  const { lang, t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const translator = useTranslator();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  // Problems are pointed out after the first attempt to save, then cleared as they are fixed.
  const [wasTried, setWasTried] = useState(false);

  const { draft, id, change } = editor;
  const logs = content.data.logs;
  const texts = t.logEditor;
  const textFields = logTextFields(draft);
  const gaps = bilingualGaps(draft, textFields);
  const problems = wasTried ? logProblems(draft, logs, id) : {};
  const hasGaps = gaps.blank.length > 0 || gaps.missing.length > 0;
  const problemText = (key) => problems[key] && texts.errors[problems[key]];
  const set = (key) => (event) => change({ [key]: event.target.value });
  const city = cityPreview(logs, id, draft, lang);
  const isBusy = isSaving || translator.busy;

  const leave = async () => {
    if (editor.isDirty && !(await confirm({ title: texts.discardTitle, text: texts.discardText, action: texts.discardAction, danger: true }))) return;
    if (draft.imagePreview) URL.revokeObjectURL(draft.imagePreview);
    editor.close();
  };

  const chooseImage = (file) => {
    if (!file) return;
    if (draft.imagePreview) URL.revokeObjectURL(draft.imagePreview);
    change({ image: file, imagePreview: URL.createObjectURL(file) });
  };

  const write = async (next) => {
    setError("");
    setIsSaving(true);
    try {
      await saveLog(next, id);
      await content.reload("logs");
      if (next.imagePreview) URL.revokeObjectURL(next.imagePreview);
      editor.close();
      toast(id ? texts.saved : texts.added);
    } catch (failure) {
      console.error("Saving the log failed:", failure);
      setError(errorText(failure, { document: "posts" }));
    } finally {
      setIsSaving(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setWasTried(true);
    const found = logProblems(draft, logs, id);
    const first = PROBLEM_FIELDS.find((key) => found[key]);
    if (first) {
      form.elements.namedItem(first)?.focus();
      return;
    }
    // Both languages must be complete; if one is missing, the notice offers to translate it.
    if (hasGaps) {
      requestAnimationFrame(() => form.querySelector("[data-gaps]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    await write(draft);
  };

  // Translates every missing field (one request per direction), then saves.
  const translateAndSave = async () => {
    const found = logProblems(draft, logs, id);
    if (Object.keys(found).length > 0) return;
    let next = draft;
    for (const job of translationJobs(draft, gaps.missing)) {
      const translated = await translator.translate({ ...job, context: "log" });
      if (!translated) return;
      next = { ...next, [job.to]: { ...next[job.to], ...translated } };
    }
    change({ ar: next.ar, en: next.en });
    await write(next);
  };

  return (
    <form onSubmit={submit} className="backstage-in">
      <Button look="quiet" icon="back" onClick={leave} disabled={isSaving} className="over-network -ms-3 mb-3">
        {texts.back}
      </Button>
      <PageHeader title={id ? texts.editTitle : texts.newTitle} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0 space-y-6">
          <Panel title={texts.text.title} hint={texts.text.hint}>
            <BilingualLogFields value={draft} onChange={(key, patch) => change((current) => ({ [key]: { ...current[key], ...patch } }))} fields={textFields} missing={wasTried ? gaps.missing : []} />
            {wasTried && hasGaps && (
              <div data-gaps="" className="mt-5">
                <MissingLanguageNotice gaps={gaps} busy={isBusy} error={translator.error} onTranslateAndSave={translateAndSave} />
              </div>
            )}
          </Panel>

          <Panel title={texts.picture.title} hint={texts.picture.hint}>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-edge bg-paper px-4 text-sm font-medium transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink hover:border-ink">
                <Icon name="image" />
                {draft.image || draft.imageUrl ? texts.picture.replace : texts.picture.choose}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(event) => chooseImage(event.target.files?.[0])} className="sr-only" />
              </label>
              <p className="min-w-0 break-words text-sm text-soft">
                {draft.image ? format(texts.picture.size, { name: draft.image.name, size: Math.ceil(draft.image.size / 1024) }) : draft.imageUrl ? texts.picture.current : t.logs.noImage}
              </p>
            </div>
          </Panel>

          <Panel title={texts.details.title}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={texts.details.date}>{(field) => <input {...field} type="date" required value={draft.date} onChange={set("date")} className={inputClass} />}</Field>
              <Field label={texts.details.tags} hint={texts.details.tagsHint} optional>
                {(field) => <input {...field} type="text" dir="ltr" value={draft.tagsStr} onChange={set("tagsStr")} placeholder="Next.js, Firebase, Gemini" className={inputClass} />}
              </Field>
              <Field label={texts.details.slug} hint={texts.details.slugHint} error={problemText("slug")} className="sm:col-span-2">
                {(field) => (
                  <input {...field} name="slug" type="text" dir="ltr" autoCapitalize="none" spellCheck={false} required value={draft.slug} onChange={set("slug")} placeholder="coop, munset, car-rental" className={inputClass} />
                )}
              </Field>
              <Field label={texts.details.github} error={problemText("githubUrl")} optional>
                {(field) => <input {...field} name="githubUrl" type="url" dir="ltr" value={draft.githubUrl} onChange={set("githubUrl")} placeholder="https://github.com/…" className={inputClass} />}
              </Field>
              <Field label={texts.details.live} error={problemText("liveUrl")} optional>
                {(field) => <input {...field} name="liveUrl" type="url" dir="ltr" value={draft.liveUrl} onChange={set("liveUrl")} placeholder="https://…" className={inputClass} />}
              </Field>
              <div className="border-t border-rule pt-5 sm:col-span-2">
                <Switch label={texts.details.expand} hint={texts.details.expandHint} checked={draft.isExpandable} onChange={(isExpandable) => change({ isExpandable })} />
              </div>
            </div>
          </Panel>

          <Panel title={t.city.title} hint={t.city.hint}>
            <ExploreCityFields
              value={draft.explore}
              onChange={(explore) => change({ explore })}
              post={logAsPost(draft)}
              kind={city.kind}
              standsAt={city.standsAt}
              pinnedBy={city.pinnedBy}
            />
          </Panel>
        </div>

        <div className="min-w-0 max-xl:max-w-md xl:sticky xl:top-8">
          <CardPreview draft={draft} />
        </div>
      </div>

      <SaveBar note={editor.isDirty && <Tape>{t.questions.dirty}</Tape>}>
        <Button type="submit" look="primary" busy={isSaving} disabled={translator.busy}>
          {isSaving ? t.common.saving : id ? texts.save : texts.add}
        </Button>
        <Button look="quiet" onClick={leave} disabled={isSaving}>
          {t.common.cancel}
        </Button>
        {error && <Note className="order-last basis-full">{error}</Note>}
      </SaveBar>
    </form>
  );
}
