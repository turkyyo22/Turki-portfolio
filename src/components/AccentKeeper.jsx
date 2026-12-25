"use client";

import { useLayoutEffect } from "react";

import { restoreAccent } from "@/lib/accent";

/**
 * Keeps the colour the visitor picked when they switch language. It sits in the
 * layout, which is built again for the other language, and it runs before that
 * page is painted, so the default colour never flashes in between.
 */
export default function AccentKeeper({ lang }) {
  useLayoutEffect(() => {
    restoreAccent();
  }, [lang]);

  return null;
}
