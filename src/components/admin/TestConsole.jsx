"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import ChatMessage from "@/components/assistant/ChatMessage";
import CoreBot from "@/components/assistant/CoreBot";
import { getAdminIdToken } from "@/lib/adminApi";
import { ASSISTANT_LIMITS } from "@/lib/assistant/limits";
import { useAssistantChat } from "@/lib/assistant/useAssistantChat";
import { useAdminText } from "./AdminText";
import Tabs from "./ui/Tabs";

/** Chats with the assistant using the unpublished draft. Visitors are not affected. */
export default function TestConsole({ draft }) {
  const { lang: uiLang, t, errorText } = useAdminText();
  const [text, setText] = useState("");
  const [siteLanguage, setSiteLanguage] = useState(uiLang);
  const listRef = useRef(null);
  const getRequestOptions = useCallback(
    async () => ({
      idToken: await getAdminIdToken(),
      options: {
        draftPrompt: draft.prompt,
        includeProjects: draft.includeProjects,
        includeCv: draft.includeCv,
        lang: siteLanguage,
      },
    }),
    [draft, siteLanguage]
  );
  const { messages, isLoading, send, reset } = useAssistantChat({ errorText, getRequestOptions });

  // Keep the newest words in view while an answer streams in.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const submit = (event) => {
    event.preventDefault();
    if (!text.trim() || isLoading) return;
    send(text);
    setText("");
  };

  return (
    <section data-stage="" aria-label={t.test.title} className="flex h-[36rem] min-w-0 flex-col overflow-hidden rounded-lg xl:h-[calc(100dvh-14.5rem)] xl:max-h-[46rem] xl:min-h-[24rem]">
      <div className="border-b border-white/10 px-4 py-3">
        <h2 className="font-semibold">{t.test.title}</h2>
        <p className="mt-0.5 text-xs leading-5 text-white/65">{t.test.hint}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-white/65">{t.test.site}</span>
          <Tabs small label={t.test.site} tabs={["en", "ar"].map((id) => ({ id, label: t.common.languages[id] }))} value={siteLanguage} onChange={setSiteLanguage} />
          <button type="button" onClick={reset} disabled={messages.length === 0} className="ms-auto min-h-8 px-2 text-xs text-white/75 hover:text-white disabled:opacity-40">
            {t.test.clear}
          </button>
        </div>
      </div>
      <div ref={listRef} aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
        {messages.length === 0 && (
          <div className="m-auto flex max-w-56 flex-col items-center gap-4 text-center">
            <CoreBot size={64} floating />
            <p className="text-sm leading-6 text-white/65">{t.test.empty}</p>
          </div>
        )}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t border-white/10 p-3">
        <input
          aria-label={t.test.field}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={ASSISTANT_LIMITS.maxUserMessageChars}
          dir="auto"
          placeholder={t.test.placeholder}
          className="min-h-10 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/5 px-3 text-sm placeholder:text-white/50"
        />
        <button type="submit" disabled={!text.trim() || isLoading} className="min-h-10 rounded-lg bg-cyan px-4 text-sm font-bold text-[#050a15] disabled:opacity-40">
          {t.test.send}
        </button>
      </form>
    </section>
  );
}
