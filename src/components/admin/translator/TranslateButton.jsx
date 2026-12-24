"use client";

import { useAdminText } from "../AdminText";
import Button from "../ui/Button";

/** Asks the AI to translate. Shows that it is working in place of its label. */
export default function TranslateButton({ busy = false, children, ...props }) {
  const { t } = useAdminText();
  return (
    <Button look="ai" size="sm" icon="ai" busy={busy} {...props}>
      {busy ? t.translate.busy : children}
    </Button>
  );
}
