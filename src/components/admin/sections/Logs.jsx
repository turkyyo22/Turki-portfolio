"use client";

import Image from "next/image";
import { useLayoutEffect, useState } from "react";

import { deleteLog } from "@/lib/adminContent";
import { formatDay, logDraft, logTextFields } from "@/lib/adminDrafts";
import { coverOf } from "@/lib/caseStudies";
import { bilingualGaps } from "@/lib/content/bilingual";
import { localizePost } from "@/lib/content/normalize";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import Button, { IconButton } from "../ui/Button";
import { useFeedback } from "../ui/Feedback";
import Icon from "../ui/Icon";
import { EmptyState, Loadable, PageHeader } from "../ui/Page";
import LogEditor from "./LogEditor";

function Thumbnail({ src, label }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span role="img" aria-label={label} className="grid h-full w-full place-items-center text-soft">
        <Icon name="image" className="h-7 w-7" />
      </span>
    );
  }
  return <Image src={src} alt="" fill sizes="176px" onError={() => setFailed(true)} className="object-cover" />;
}

/** The project cards of the home page: the list, or the one being edited in its place. */
export default function Logs({ content, editor }) {
  const { lang, t } = useAdminText();
  const { toast, confirm } = useFeedback();
  const logs = content.data.logs;
  const isEditing = Boolean(editor.draft);

  // The editor starts at its top; closing it goes back to the same place in the list.
  useLayoutEffect(() => {
    if (!isEditing) return undefined;
    const main = document.getElementById("backstage-main");
    const top = window.scrollY;
    window.scrollTo(0, 0);
    main?.focus({ preventScroll: true });
    return () => {
      main?.focus({ preventScroll: true });
      requestAnimationFrame(() => window.scrollTo(0, top));
    };
  }, [isEditing]);

  if (isEditing) return <LogEditor key={editor.id ?? "new"} content={content} editor={editor} />;

  const remove = async (log, title) => {
    const question = { title: format(t.logs.confirmDelete, { title }), text: t.logs.confirmDeleteText, action: t.common.delete, danger: true };
    if (!(await confirm(question))) return;
    try {
      await deleteLog(log.id);
      content.set("logs", (current) => current.filter((item) => item.id !== log.id));
      toast(t.logs.deleted);
    } catch (error) {
      console.error("Deleting the log failed:", error);
      toast(t.logs.deleteFailed, "danger");
    }
  };

  return (
    <div className="backstage-in">
      <PageHeader title={t.logs.title} lead={t.logs.lead}>
        {content.status.logs === "ready" && (
          <Button look="primary" icon="plus" onClick={() => editor.open(null)}>
            {t.logs.add}
          </Button>
        )}
      </PageHeader>

      <Loadable status={content.status.logs} onReload={() => content.retry("logs")} rows={4}>
        {logs.length === 0 ? (
          <EmptyState icon="logs">{t.logs.empty}</EmptyState>
        ) : (
          <ul className="divide-y divide-rule overflow-hidden rounded-lg border border-rule bg-paper">
            {logs.map((log) => {
              const title = localizePost(log, lang).title;
              const missing = [...new Set(bilingualGaps(log, logTextFields(logDraft(log))).missing.map((gap) => gap.lang))];
              return (
                <li key={log.id} className="relative flex items-center gap-3 p-3 transition-colors hover:bg-floor/50 sm:gap-5 sm:p-4">
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded bg-floor sm:w-40">
                    <Thumbnail key={log.imageUrl} src={coverOf(log)} label={t.logs.noImage} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[0.9375rem] font-medium leading-6 sm:text-base">
                      {/* The whole row opens the editor; Delete sits above it. */}
                      <button type="button" onClick={() => editor.open(log)} className="text-start before:absolute before:inset-0">
                        <span dir="auto" className="line-clamp-2">
                          {title}
                        </span>
                      </button>
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-soft">
                      <time dateTime={log.date}>{formatDay(log.date, lang)}</time>
                      <bdi>{log.slug ? `#${log.slug}` : t.logs.noTag}</bdi>
                      {missing.length === 0 ? (
                        <span>{t.logs.complete}</span>
                      ) : (
                        missing.map((gap) => (
                          <span key={gap} className="rounded-sm bg-tape px-1.5 text-tape-ink">
                            {format(t.logs.missing, { language: t.common.languages[gap] })}
                          </span>
                        ))
                      )}
                    </p>
                  </div>
                  <span aria-hidden="true" className="hidden text-soft sm:block">
                    <Icon name="edit" />
                  </span>
                  <IconButton icon="delete" look="danger" label={`${t.common.delete}: ${title}`} onClick={() => remove(log, title)} className="relative" />
                </li>
              );
            })}
          </ul>
        )}
      </Loadable>
    </div>
  );
}
