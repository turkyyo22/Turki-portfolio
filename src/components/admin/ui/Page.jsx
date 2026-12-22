"use client";

import { useAdminText } from "../AdminText";
import Button from "./Button";
import Icon from "./Icon";

/** The top of a section: its name, what it is for, and its main action. */
export function PageHeader({ title, lead, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="over-network min-w-0 max-w-2xl">
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight rtl:tracking-normal sm:text-[2rem]">{title}</h1>
        {lead && <p className="mt-1.5 text-[0.9375rem] leading-6 text-soft">{lead}</p>}
      </div>
      {children && <div className="over-network flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Panel({ title, hint, action, className = "", children }) {
  return (
    <section className={`rounded-lg border border-rule bg-paper p-4 sm:p-6 ${className}`}>
      {title && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-7">{title}</h2>
            {hint && <p className="mt-0.5 text-sm leading-6 text-soft">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon, children, action }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-edge bg-paper/60 px-6 py-14 text-center">
      <Icon name={icon} className="h-8 w-8 text-soft" />
      <p className="max-w-sm text-sm leading-6 text-soft">{children}</p>
      {action}
    </div>
  );
}

/** Something went wrong (or needs a look), in place, next to what it is about. */
export function Note({ tone = "danger", className = "", children }) {
  const looks = { danger: "border-danger/40 bg-danger/10 text-danger", tape: "border-tape/40 bg-tape/10", ai: "border-spike/40 bg-spike/10" };
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={`rounded-md border px-3 py-2 text-sm leading-6 ${looks[tone]} ${className}`}>
      {children}
    </div>
  );
}

/** Shows `children` once a part of the content has arrived; until then a placeholder, or a way to try again. */
export function Loadable({ status, onReload, rows = 3, children }) {
  const { t } = useAdminText();
  if (status === "loading") {
    return (
      <div role="status" aria-label={t.common.loading} className="grid gap-3">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="h-20 animate-pulse rounded-lg bg-paper/70" />
        ))}
      </div>
    );
  }
  if (status === "error") {
    return (
      <EmptyState icon="alert" action={<Button onClick={onReload}>{t.common.reload}</Button>}>
        {t.common.loadFailed}
      </EmptyState>
    );
  }
  return children;
}

/** The bar at the bottom of a long form that keeps Save in reach. */
export function SaveBar({ note, children }) {
  return (
    <div data-save-bar="" className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-rule bg-floor px-4 py-3 sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center gap-2">
        {children}
        <div className="ms-auto text-xs">{note}</div>
      </div>
    </div>
  );
}
