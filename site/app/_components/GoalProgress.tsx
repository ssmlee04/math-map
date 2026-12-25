"use client";

import { pageCount, remaining } from "@/lib/known";
import { useHydrated, useKnown } from "@/lib/known-store";

/** ", M pages left for you", to follow the number of pages of a goal. `names` are those pages. */
export function GoalProgress({ names }: { names: string[] }) {
  const hydrated = useHydrated();
  const { known } = useKnown();
  const left = remaining(
    names.map((name) => ({ name })),
    known,
  ).length;

  // The live region is there from the start, so that a later change of its text is announced.
  return <span aria-live="polite">{hydrated && `, ${pageCount(left)} left for you`}</span>;
}
