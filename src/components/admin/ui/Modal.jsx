"use client";

import { useEffect, useId, useRef } from "react";

import { useAdminText } from "../AdminText";
import { IconButton } from "./Button";

const LOOKS = {
  dialog: "backstage-dialog m-auto max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] rounded-lg",
  // A sheet at the end of the line; on phones it comes up from the bottom.
  sheet:
    "backstage-sheet m-0 ms-auto h-dvh max-h-none w-[min(34rem,100vw)] max-w-none max-sm:mt-auto max-sm:h-auto max-sm:max-h-[92dvh] max-sm:w-full max-sm:rounded-t-xl",
  menu: "backstage-sheet m-0 me-auto h-dvh max-h-none w-[min(18rem,85vw)] max-w-none",
};

let locks = 0;
let unlocked = {};

/**
 * Stops the page behind from scrolling while any modal is open, and fills the
 * place of the scrollbar so nothing moves. Set on the body: on the root element
 * it would unstick everything sticky.
 */
function lockScroll() {
  const { style } = document.body;
  if (locks === 0) {
    unlocked = { overflow: style.overflow, paddingRight: style.paddingRight };
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    style.overflow = "hidden";
    if (scrollbar > 0) style.paddingRight = `${scrollbar}px`;
  }
  locks += 1;
  return () => {
    locks -= 1;
    if (locks === 0) Object.assign(style, unlocked);
  };
}

/**
 * A modal on the native <dialog>, which traps focus and closes on Escape.
 * `onClose` is a request: the owner may ask first and leave `open` as it is.
 */
export default function Modal({ open, onClose, title, look = "dialog", children }) {
  const { t } = useAdminText();
  const titleId = useId();
  const ref = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return undefined;
    const opener = document.activeElement;
    dialog.showModal();
    // Start at the first control of the content, not at the close button.
    bodyRef.current?.querySelector("input, textarea, select, button, a[href]")?.focus();
    const unlock = lockScroll();
    return () => {
      unlock();
      dialog.close();
      // The browser gives the focus back to what opened this dialog, unless another
      // dialog on top of it closes at the same moment.
      window.setTimeout(() => {
        if (document.activeElement === document.body && opener?.isConnected) opener.focus();
      });
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-side={look === "menu" ? "start" : "end"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Pressing Escape repeatedly closes a dialog without asking. If the owner
        // still wants it open, bring it back and let them decide.
        if (!open || event.target !== event.currentTarget || event.currentTarget.open) return;
        event.currentTarget.showModal();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`overflow-hidden bg-paper p-0 text-ink ${LOOKS[look]}`}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col sm:h-full">
          <div className="flex items-center justify-between gap-4 border-b border-rule py-3 pe-3 ps-5">
            <h2 id={titleId} className="min-w-0 text-lg font-semibold leading-7">
              {title}
            </h2>
            <IconButton icon="close" label={t.common.close} onClick={onClose} />
          </div>
          <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </div>
      )}
    </dialog>
  );
}
