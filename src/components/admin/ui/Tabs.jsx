"use client";

/** A row of choices where one is always on. `tabs`: [{ id, label }]. With `panelId` they are tabs; without it, a plain choice. */
export default function Tabs({ tabs, value, onChange, label, panelId, small = false, className = "" }) {
  const move = (event) => {
    const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === value);
    const next = (index + step + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    event.currentTarget.children[next]?.focus();
  };

  return (
    <div role={panelId ? "tablist" : "radiogroup"} aria-label={label} onKeyDown={move} className={`inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md border border-edge/60 p-0.5 ${className}`}>
      {tabs.map((tab) => {
        const on = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role={panelId ? "tab" : "radio"}
            {...(panelId ? { "aria-selected": on, "aria-controls": panelId } : { "aria-checked": on })}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`whitespace-nowrap rounded font-medium transition-colors ${small ? "min-h-7 px-2.5 text-xs" : "min-h-9 px-3.5 text-sm"} ${on ? "bg-tape text-tape-ink" : "opacity-70 hover:opacity-100"}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
