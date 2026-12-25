"use client";

import Link from "next/link";
import { isReady, nextPage, pageCount, unknownDependencies, type ListItem } from "@/lib/known";
import { useHydrated, useKnown } from "@/lib/known-store";
import { KIND_LABEL } from "@/lib/types";

/** A goal's reading list. Until hydrated, and without JavaScript, it is the plain list. */
export function ReadingList({ items, pageNames }: { items: ListItem[]; pageNames: string[] }) {
  const hydrated = useHydrated();
  const { known, mark, unmark } = useKnown();
  const next = nextPage(items, known);

  return (
    <>
      {hydrated && (
        <p>
          {next ? (
            <>
              Next: <Link href={`/p/${next.slug}`}>{next.title}</Link>
            </>
          ) : (
            "You know every page on this list"
          )}
        </p>
      )}
      <ol>
        {items.map(entry)}
      </ol>
    </>
  );

  // A function, not a component declared here: that would remount every entry on each change and
  // lose the reader's keyboard focus.
  function entry(item: ListItem) {
    const isKnown = known.has(item.name);
    const beneath = isKnown ? unknownDependencies(item, items, known) : [];
    const also = `Also mark the ${pageCount(beneath.length)} it depends on`;

    return (
      <li key={item.slug} className={isKnown ? "known" : undefined}>
        <Link href={`/p/${item.slug}`}>{item.title}</Link> <span className="kind">{KIND_LABEL[item.kind]}</span>
        {hydrated && (
          <>
            {isKnown && <span className="state"> ✓ Known</span>}
            {isReady(item, items, known) && <span className="state"> Ready to learn</span>}{" "}
            <button
              type="button"
              aria-label={isKnown ? `Undo marking ${item.title} as known` : `Mark ${item.title} as known`}
              onClick={() => (isKnown ? unmark : mark)([item.name], pageNames)}
            >
              {isKnown ? "Undo" : "Mark as known"}
            </button>
            {beneath.length > 0 && (
              <>
                {" "}
                <button
                  type="button"
                  aria-label={`${also}, for ${item.title}`}
                  onClick={(event) => {
                    // This button goes away, so leave the focus on the entry's other one.
                    (event.currentTarget.previousElementSibling as HTMLElement).focus();
                    mark(beneath.map((dep) => dep.name), pageNames);
                  }}
                >
                  {also}
                </button>
              </>
            )}
          </>
        )}
      </li>
    );
  }
}
