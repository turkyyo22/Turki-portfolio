"use client";

import Icon from "./Icon";

const LOOKS = {
  primary: "bg-ink/90 text-floor hover:bg-ink",
  secondary: "border border-edge bg-paper text-ink hover:border-ink",
  quiet: "text-soft hover:bg-ink/[0.06] hover:text-ink",
  danger: "bg-danger text-paper hover:bg-danger/85",
  ai: "border border-spike/70 bg-spike/15 text-ink hover:bg-spike hover:text-tape-ink",
};
const SIZES = { md: "min-h-10 px-4 text-sm", sm: "min-h-8 px-3 text-xs" };

const Spinner = () => <span aria-hidden="true" className="loader-spin h-4 w-4 shrink-0 rounded-full border-2 border-current border-t-transparent" />;

/** The dashboard's button. `look="ai"` is for anything the AI does; `busy` shows a spinner in place of the icon. */
export default function Button({ look = "secondary", size = "md", icon, busy = false, disabled = false, type = "button", className = "", children, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${LOOKS[look]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {busy ? <Spinner /> : icon && <Icon name={icon} className="h-[1.125rem] w-[1.125rem]" />}
      {children}
    </button>
  );
}

/** A square button with only an icon. `label` names it for screen readers and the tooltip. */
export function IconButton({ icon, label, look = "quiet", className = "", ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        look === "danger" ? "text-soft hover:bg-danger/10 hover:text-danger" : LOOKS[look]
      } ${className}`}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
