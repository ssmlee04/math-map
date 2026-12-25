import Link from "next/link";
import { GoalProgress } from "@/app/_components/GoalProgress";
import { getSite } from "@/lib/build-pages";
import { closure } from "@/lib/goals";
import { pageCount } from "@/lib/known";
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
            {goals.map((goal) => {
              const names = closure(pages, goal.name).map((page) => page.name);
              return (
                <li key={goal.slug}>
                  <Link href={`/goal/${goal.slug}`}>{goal.title}</Link>{" "}
                  <span className="kind">
                    {pageCount(names.length)}
                    <GoalProgress names={names} />
                  </span>
                </li>
              );
            })}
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
