"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion } from "framer-motion";

import { format } from "@/lib/i18n";
import { useAdminText } from "./AdminText";
import { IconButton } from "./ui/Button";
import Icon from "./ui/Icon";
import Modal from "./ui/Modal";

const GROUPS = [
  { ids: ["overview", "inbox"] },
  { name: "site", ids: ["logs", "projects", "skills", "cv", "links"] },
  { name: "assistant", ids: ["prompt", "questions"] },
];

export const SECTION_IDS = GROUPS.flatMap((group) => group.ids);

const rowClass = "relative flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-start text-sm transition-colors";

/** The sections, with a strip of tape on the current one that slides to wherever you go. */
function Nav({ id, section, go, unread, dirty }) {
  const { t } = useAdminText();
  return (
    <nav aria-label={t.shell.nav}>
      <LayoutGroup id={id}>
        {GROUPS.map((group, index) => (
          <div key={group.name ?? "main"} className={index > 0 ? "mt-6" : ""}>
            {group.name && <h2 className="mb-1 px-3 text-xs leading-6 text-soft">{t.shell.groups[group.name]}</h2>}
            <ul>
              {group.ids.map((item) => {
                const isCurrent = item === section;
                return (
                  <li key={item}>
                    <button type="button" onClick={() => go(item)} aria-current={isCurrent ? "page" : undefined} className={`${rowClass} ${isCurrent ? "font-semibold text-tape-ink" : "hover:bg-ink/[0.06]"}`}>
                      {isCurrent && <motion.span layoutId="tape" aria-hidden="true" transition={{ type: "spring", stiffness: 520, damping: 42 }} className="tape absolute inset-x-0 inset-y-1" />}
                      <Icon name={item} className="relative h-5 w-5" />
                      <span className="relative min-w-0 flex-1 truncate">{t.shell.sections[item]}</span>
                      {item === "inbox" && unread > 0 && (
                        <span className={`relative min-w-6 rounded px-1.5 text-center text-xs font-medium leading-5 tabular-nums ${isCurrent ? "bg-tape-ink text-tape" : "bg-tape text-tape-ink"}`}>
                          <span aria-hidden="true">{unread}</span>
                          <span className="sr-only">{format(t.shell.unread, { count: unread })}</span>
                        </span>
                      )}
                      {dirty[item] && (
                        <span title={t.shell.unsaved} className={`relative h-2.5 w-2.5 rounded-full ${isCurrent ? "bg-tape-ink" : "bg-tape"}`}>
                          <span className="sr-only">{t.shell.unsaved}</span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </LayoutGroup>
    </nav>
  );
}

function AccountLinks({ onSwitchLanguage, onSignOut }) {
  const { lang, t } = useAdminText();
  const quiet = `${rowClass} text-soft hover:bg-ink/[0.06] hover:text-ink`;
  return (
    <div>
      <a href={`/${lang}`} target="_blank" rel="noopener" className={quiet}>
        <Icon name="external" /> {t.shell.viewSite}
      </a>
      <button type="button" onClick={onSwitchLanguage} aria-label={t.shell.otherLanguageLabel} className={quiet}>
        <Icon name="language" /> {t.shell.otherLanguage}
      </button>
      <button type="button" onClick={onSignOut} className={quiet}>
        <Icon name="signOut" /> {t.shell.signOut}
      </button>
    </div>
  );
}

/** The frame around every section: navigation at the side, or behind a menu button on small screens. */
export default function Shell({ section, go, unread, dirty, onSwitchLanguage, onSignOut, children }) {
  const { t } = useAdminText();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mainRef = useRef(null);
  const shown = useRef(section);

  // A new section starts at its top, with the keyboard at its beginning.
  useEffect(() => {
    if (shown.current === section) return;
    shown.current = section;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [section]);

  const goFromMenu = (id) => {
    setIsMenuOpen(false);
    go(id);
  };
  const nav = { section, unread, dirty };
  const account = { onSwitchLanguage, onSignOut };

  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a href="#backstage-main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        {t.shell.skip}
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-e border-rule px-3 py-5 backdrop-blur-[14px] lg:flex">
        <div className="mb-6 px-3">
          <p className="text-xl font-bold leading-7">{t.shell.brand}</p>
          <p className="text-xs leading-5 text-soft">{t.shell.tagline}</p>
        </div>
        <Nav id="side" {...nav} go={go} />
        <div className="mt-auto border-t border-rule pt-3">
          <AccountLinks {...account} />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex min-h-14 items-center gap-1 border-b border-rule bg-floor/95 px-2 lg:hidden">
        <IconButton icon="menu" label={t.shell.menu} onClick={() => setIsMenuOpen(true)} className="!text-ink" />
        <p className="min-w-0 truncate font-semibold">{t.shell.sections[section]}</p>
        {unread > 0 && section !== "inbox" && (
          <button type="button" onClick={() => go("inbox")} className="ms-auto min-h-10 px-2">
            <span className="tape px-3 text-xs font-medium leading-6">{format(t.shell.unread, { count: unread })}</span>
          </button>
        )}
      </header>
      <Modal look="menu" open={isMenuOpen} onClose={() => setIsMenuOpen(false)} title={t.shell.brand}>
        <div className="flex min-h-full flex-col gap-6 p-3">
          <Nav id="menu" {...nav} go={goFromMenu} />
          <div className="mt-auto border-t border-rule pt-3">
            <AccountLinks {...account} />
          </div>
        </div>
      </Modal>

      <main id="backstage-main" ref={mainRef} tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[88rem] px-4 py-6 outline-none sm:px-8 lg:py-8">
        {children}
      </main>
    </div>
  );
}
