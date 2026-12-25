import Link from "next/link";
import { getSite } from "@/lib/build-pages";
import { closure } from "@/lib/goals";
import { readingOrder } from "@/lib/order";
import { KIND_LABEL } from "@/lib/types";

export default function Home() {
  const { pages } = getSite();
  const ordered = readingOrder(pages);
  const goals = ordered.filter((page) => page.goal);
  const areas = Map.groupBy(ordered, (page) => page.area);

  return (
    <main>
      <h1>Math Map</h1>
      {pages.length === 0 && <p>No pages are published yet.</p>}
      {goals.length > 0 && (
        <section>
          <h2>Goals</h2>
          <ul>
            {goals.map((goal) => (
              <li key={goal.slug}>
                <Link href={`/goal/${goal.slug}`}>{goal.title}</Link>{" "}
                <span className="kind">{closure(pages, goal.name).length} pages</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {[...areas].map(([area, inArea]) => (
        <section key={area}>
          <h2>{area}</h2>
          <ul>
            {inArea.map((page) => (
              <li key={page.slug}>
                <Link href={`/p/${page.slug}`}>{page.title}</Link> <span className="kind">{KIND_LABEL[page.kind]}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
