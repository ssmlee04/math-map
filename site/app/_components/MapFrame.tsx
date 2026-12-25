"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isReady, type ListItem } from "@/lib/known";
import { useHydrated, useKnown } from "@/lib/known-store";

/**
 * The box a goal's map scrolls in. It leaves the server's drawing alone, and marks known and ready
 * pages with style rules, and says what they mean; on the server and while hydrating there are none, so without JavaScript the
 * map carries no marks.
 */
export function MapFrame({ items, children }: { items: ListItem[]; children: ReactNode }) {
  const hydrated = useHydrated();
  const { known } = useKnown();
  const frame = useRef<HTMLDivElement>(null);

  // The goal is alone in the middle of the top row, so a narrow window must start in the middle.
  useEffect(() => {
    const box = frame.current!;
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  }, []);

  const rules = (hydrated ? items : []).flatMap((item) => {
    const node = `.goal-map [data-page=${JSON.stringify(item.name)}]`;
    if (known.has(item.name)) {
      return [
        `${node} rect { fill: var(--known-fill); }`,
        `${node} text { fill: var(--muted); }`,
        `${node} .check { display: inline; fill: var(--foreground); }`,
      ];
    }
    // As specific as the plain `.goal-map rect`, which it follows, and less than the hover and focus rules.
    const ready = `.goal-map :where([data-page=${JSON.stringify(item.name)}]) rect`;
    return isReady(item, items, known) ? [`${ready} { stroke: var(--foreground); stroke-width: 3; }`] : [];
  });

  // What the marks mean, for as long as there are any.
  const legend = [
    items.some((item) => known.has(item.name)) && "✓ marks a page you know",
    items.some((item) => isReady(item, items, known)) && "a thick outline marks a page you are ready to learn",
  ].filter(Boolean);

  return (
    <>
      <div className="goal-map" ref={frame}>
        {rules.length > 0 && <style>{rules.join("\n")}</style>}
        {children}
      </div>
      {hydrated && legend.length > 0 && <p className="map-legend">{legend.join("; ")}.</p>}
    </>
  );
}
