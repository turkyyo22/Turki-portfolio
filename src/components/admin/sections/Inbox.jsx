"use client";

import { useState } from "react";

import { deleteMessage, markMessageRead } from "@/lib/adminContent";
import { formatDay } from "@/lib/adminDrafts";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import Button from "../ui/Button";
import { useFeedback } from "../ui/Feedback";
import { EmptyState, Loadable, PageHeader } from "../ui/Page";
import Tape from "../ui/Tape";

/** Messages from the contact form: the list, and the one being read beside it (or in its place on phones). */
export default function Inbox({ content }) {
  const { lang, t, errorText } = useAdminText();
  const { toast, confirm } = useFeedback();
  const [openId, setOpenId] = useState(null);
  const messages = content.data.messages;
  const open = messages.find((message) => message.id === openId);

  const markRead = async (id) => {
    try {
      await markMessageRead(id);
      content.set("messages", (current) => current.map((message) => (message.id === id ? { ...message, isRead: true } : message)));
    } catch (error) {
      console.error("Marking the message failed:", error);
      toast(errorText(error, { document: "messages" }), "danger");
    }
  };

  const remove = async (message) => {
    const question = { title: format(t.inbox.confirmDelete, { name: message.name || message.email }), text: t.inbox.confirmDeleteText, action: t.common.delete, danger: true };
    if (!(await confirm(question))) return;
    try {
      await deleteMessage(message.id);
      setOpenId((current) => (current === message.id ? null : current));
      content.set("messages", (current) => current.filter((item) => item.id !== message.id));
      toast(t.inbox.deleted);
      // The button that was pressed is gone with the message.
      document.getElementById("backstage-main")?.focus({ preventScroll: true });
    } catch (error) {
      console.error("Deleting the message failed:", error);
      toast(t.inbox.deleteFailed, "danger");
    }
  };

  return (
    <>
      <PageHeader title={t.inbox.title} lead={t.inbox.lead} />
      <Loadable status={content.status.messages} onReload={() => content.retry("messages")} rows={4}>
        {messages.length === 0 ? (
          <EmptyState icon="inbox">{t.inbox.empty}</EmptyState>
        ) : (
          <div className="overflow-hidden rounded-lg border border-rule bg-paper lg:grid lg:h-[calc(100dvh-13rem)] lg:min-h-[26rem] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <ul aria-label={t.inbox.list} className={`divide-y divide-rule border-rule lg:overflow-y-auto lg:border-e ${open ? "max-lg:hidden" : ""}`}>
              {messages.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(message.id)}
                    aria-current={message.id === openId || undefined}
                    className={`block w-full px-4 py-3.5 text-start transition-colors -outline-offset-2 sm:px-5 ${message.id === openId ? "bg-floor" : "hover:bg-floor/60"}`}
                  >
                    <span className="flex items-center gap-2">
                      <span dir="auto" className={`min-w-0 flex-1 truncate ${message.isRead ? "" : "font-semibold"}`}>
                        {message.name}
                      </span>
                      {message.isRead ? <span className="shrink-0 text-xs text-soft">{formatDay(message.createdAt, lang)}</span> : <Tape>{t.inbox.unread}</Tape>}
                    </span>
                    <span dir="auto" className="mt-1 line-clamp-2 text-sm leading-6 text-soft">
                      {message.message}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {open ? (
              <article key={open.id} className="backstage-in flex min-w-0 flex-col p-4 sm:p-6 lg:overflow-y-auto">
                <Button look="quiet" icon="back" onClick={() => setOpenId(null)} className="-ms-3 mb-2 self-start lg:hidden">
                  {t.inbox.back}
                </Button>
                <header className="border-b border-rule pb-4">
                  <h2 dir="auto" className="text-xl font-semibold">
                    {open.name}
                  </h2>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-soft">
                    <a href={`mailto:${open.email}`} dir="ltr" className="break-all text-ink underline underline-offset-4">
                      {open.email}
                    </a>
                    <span>{formatDay(open.createdAt, lang, { time: true })}</span>
                  </p>
                </header>
                <p dir="auto" className="max-w-prose whitespace-pre-wrap break-words py-5 leading-7">
                  {open.message}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {!open.isRead && (
                    <Button look="primary" icon="check" onClick={() => markRead(open.id)}>
                      {t.inbox.markRead}
                    </Button>
                  )}
                  <a href={`mailto:${open.email}`} className="inline-flex min-h-10 items-center rounded-md border border-edge px-4 text-sm font-medium transition-colors hover:border-ink">
                    {t.inbox.reply}
                  </a>
                  <Button look="quiet" icon="delete" onClick={() => remove(open)} className="ms-auto hover:!bg-danger/10 hover:!text-danger">
                    {t.common.delete}
                  </Button>
                </div>
              </article>
            ) : (
              <p className="hidden place-items-center p-6 text-sm text-soft lg:grid">{t.inbox.pick}</p>
            )}
          </div>
        )}
      </Loadable>
    </>
  );
}
