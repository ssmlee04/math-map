"use client";

import { useHydrated, useKnown } from "@/lib/known-store";

/** The mark on a page's own view. `pageNames` are the names of all pages. */
export function KnownButton({ name, pageNames }: { name: string; pageNames: string[] }) {
  const hydrated = useHydrated();
  const { known, mark, unmark } = useKnown();
  if (!hydrated) return null;
  const isKnown = known.has(name);

  return (
    <p>
      <span role="status">{isKnown && "Marked as known "}</span>
      <button type="button" onClick={() => (isKnown ? unmark : mark)([name], pageNames)}>
        {isKnown ? "Undo" : "I know this"}
      </button>
    </p>
  );
}
