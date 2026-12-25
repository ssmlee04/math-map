import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GoalMap } from "@/app/_components/GoalMap";
import { GoalProgress } from "@/app/_components/GoalProgress";
import { ReadingList } from "@/app/_components/ReadingList";
import { getSite } from "@/lib/build-pages";
import { closure, toListItems } from "@/lib/goals";
import { pageCount } from "@/lib/known";
import { renderMarkdown } from "@/lib/render";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSite()
    .pages.filter((page) => page.goal)
    .map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/goal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const goal = getSite().pages.find((page) => page.goal && page.slug === slug);
  if (!goal) notFound();
  return { title: `${goal.title} · Math Map`, description: "Everything beneath this goal, in reading order." };
}

export default async function GoalPage({ params }: PageProps<"/goal/[slug]">) {
  const { slug } = await params;
  const { pages } = getSite();
  const goal = pages.find((page) => page.goal && page.slug === slug);
  if (!goal) notFound();

  const slugByName = new Map(pages.map((page) => [page.name, page.slug]));
  const statement = renderMarkdown(goal.statement, { file: `content/${slug}.md`, slugByName });
  const reading = closure(pages, goal.name);
  const items = toListItems(reading);

  return (
    <main>
      <p>
        <Link href="/">Math Map</Link>
      </p>
      <h1>{goal.title}</h1>
      {!goal.approved && <p className="draft">Draft: not approved</p>}
      <div dangerouslySetInnerHTML={{ __html: statement }} />

      <h2>Map</h2>
      <GoalMap title={goal.title} items={items} />

      <h2>Reading list</h2>
      <p>
        {pageCount(reading.length)}
        <GoalProgress names={reading.map((page) => page.name)} />
      </p>
      <ReadingList items={items} pageNames={pages.map((page) => page.name)} />
    </main>
  );
}
