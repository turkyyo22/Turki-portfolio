"use client";

import { useId } from "react";

import { useAdminText } from "../AdminText";

export const inputClass =
  "block w-full rounded-md border border-edge bg-black/15 px-3 py-2 text-[0.9375rem] leading-6 text-ink transition-colors placeholder:text-soft/90 hover:border-ink disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-soft";

/**
 * A labelled field. `children` is a function that receives the props that tie
 * the control to its label and hint: `{(field) => <input {...field} />}`.
 */
export default function Field({ label, hint, optional = false, error, children, className = "" }) {
  const id = useId();
  const { t } = useAdminText();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-soft"> ({t.common.optional})</span>}
      </label>
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs leading-5 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** An on/off switch with its label and an explanation. */
export function Switch({ label, hint, checked, onChange, disabled = false }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer h-6 w-10 cursor-pointer appearance-none rounded-md border border-edge bg-floor transition-colors checked:border-tape checked:bg-tape"
        />
        <span aria-hidden="true" className="pointer-events-none absolute start-1 top-1 h-4 w-4 rounded-sm bg-soft transition-transform peer-checked:translate-x-4 peer-checked:bg-tape-ink rtl:peer-checked:-translate-x-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-5 text-soft">{hint}</span>}
      </span>
    </label>
  );
}
