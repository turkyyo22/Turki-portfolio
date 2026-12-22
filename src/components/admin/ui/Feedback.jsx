"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { useAdminText } from "../AdminText";
import Button, { IconButton } from "./Button";
import Icon from "./Icon";
import Modal from "./Modal";

const SHOW_MS = 6000;

const FeedbackContext = createContext({ toast: () => {}, confirm: async () => true });

/**
 * - `toast(text, "good" | "danger")` says how something went. Errors stay until closed.
 * - `await confirm({ title, text, action, danger })` asks first, and resolves to true or false.
 */
export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const { t } = useAdminText();
  const [message, setMessage] = useState(null); // { id, text, tone }
  const [question, setQuestion] = useState(null); // { title, text, action, danger }
  const answer = useRef(null);

  const toast = useCallback((text, tone = "good") => setMessage({ id: Date.now(), text, tone }), []);
  const confirm = useCallback(
    (next) =>
      new Promise((resolve) => {
        answer.current?.(false);
        answer.current = resolve;
        setQuestion(next);
      }),
    []
  );
  const settle = (result) => {
    answer.current?.(result);
    answer.current = null;
    setQuestion(null);
  };

  useEffect(() => {
    if (!message || message.tone === "danger") return undefined;
    const timer = window.setTimeout(() => setMessage(null), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div role="status" className="backstage-toast pointer-events-none fixed inset-x-4 z-50 flex justify-center">
        <AnimatePresence mode="popLayout">
          {message && (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex max-w-xl items-center gap-3 rounded-md py-1.5 pe-1.5 ps-4 text-sm ${message.tone === "danger" ? "bg-danger text-paper" : "border border-edge bg-paper"}`}
            >
              <Icon name={message.tone === "danger" ? "alert" : "check"} className={`h-5 w-5 ${message.tone === "danger" ? "" : "text-tape"}`} />
              <span className="min-w-0 py-1.5">{message.text}</span>
              <IconButton icon="close" label={t.common.close} onClick={() => setMessage(null)} className={message.tone === "danger" ? "!text-paper hover:!bg-paper/15" : ""} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Modal open={Boolean(question)} onClose={() => settle(false)} title={question?.title}>
        <div className="p-5">
          <p className="text-sm leading-6 text-soft">{question?.text}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button onClick={() => settle(false)}>{t.common.cancel}</Button>
            <Button look={question?.danger ? "danger" : "primary"} onClick={() => settle(true)}>
              {question?.action}
            </Button>
          </div>
        </div>
      </Modal>
    </FeedbackContext.Provider>
  );
}
