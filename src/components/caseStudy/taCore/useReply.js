import { useCallback, useEffect, useRef, useState } from "react";

import { streamAssistantReply } from "@/lib/assistant/chatClient";

const IDLE = { status: "idle", text: "", startedAt: 0, firstMs: null, wholeMs: null, error: null };

/**
 * One question to the real assistant, with its real times.
 * `status`: idle → waiting → speaking → done, or failed with the error's code.
 */
export function useReply(lang) {
  const [reply, setReply] = useState(IDLE);
  const running = useRef(null);

  const stop = useCallback(() => {
    running.current?.abort();
    running.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const ask = useCallback(
    async (question) => {
      stop();
      const controller = new AbortController();
      running.current = controller;
      const startedAt = performance.now();
      const since = () => performance.now() - startedAt;
      setReply({ ...IDLE, status: "waiting", startedAt });
      try {
        const text = await streamAssistantReply({
          messages: [{ role: "user", content: question }],
          options: { lang },
          signal: controller.signal,
          onText: (soFar) => {
            const at = since();
            setReply((current) => ({ ...current, status: "speaking", text: soFar, firstMs: current.firstMs ?? at }));
          },
        });
        const wholeMs = since();
        setReply((current) => ({ ...current, status: "done", text, wholeMs }));
      } catch (error) {
        if (controller.signal.aborted) return;
        setReply((current) => ({ ...current, status: "failed", text: "", error: error.code ?? "default" }));
      }
    },
    [lang, stop]
  );

  const reset = useCallback(() => {
    stop();
    setReply(IDLE);
  }, [stop]);

  return { reply, ask, reset };
}
