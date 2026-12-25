import Link from "next/link";
import { notFound } from "next/navigation";
import { getSite } from "@/lib/build-pages";
import { closure } from "@/lib/goals";
import { renderMarkdown } from "@/lib/render";
import { KIND_LABEL } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSite()
    .pages.filter((page) => page.goal)
    .map((page) => ({ slug: page.slug }));
}

export default async function GoalPage({ params }: PageProps<"/goal/[slug]">) {
  const { slug } = await params;
  const { pages } = getSite();
  const goal = pages.find((page) => page.goal && page.slug === slug);
  if (!goal) notFound();

  const slugByName = new Map(pages.map((page) => [page.name, page.slug]));
  const statement = renderMarkdown(goal.statement, { file: `content/${slug}.md`, slugByName });
  const reading = closure(pages, goal.name);

  return (
    <main>
      <p>
        <Link href="/">Math Map</Link>
      </p>
      <h1>{goal.title}</h1>
      {!goal.approved && <p className="draft">Draft: not approved</p>}
      <div dangerouslySetInnerHTML={{ __html: statement }} />

      <h2>Reading list</h2>
      <p>{reading.length} pages</p>
      <ol>
        {reading.map((page) => (
          <li key={page.slug}>
            <Link href={`/p/${page.slug}`}>{page.title}</Link> <span className="kind">{KIND_LABEL[page.kind]}</span>
          </li>
        ))}
      </ol>
    </main>
  );
}
