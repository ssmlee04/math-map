import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KnownButton } from "@/app/_components/KnownButton";
import { getSite } from "@/lib/build-pages";
import { goalsFor } from "@/lib/goals";
import { renderMarkdown } from "@/lib/render";
import { KIND_LABEL, type Page } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSite().pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getSite().pages.find((page) => page.slug === slug);
  if (!page) notFound();
  return { title: `${page.title} · Math Map`, description: `${KIND_LABEL[page.kind]} · ${page.area}` };
}

export default async function PagePage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const { pages, includeDrafts } = getSite();
  const page = pages.find((page) => page.slug === slug);
  if (!page) notFound();

  const byName = new Map(pages.map((page) => [page.name, page]));
  const slugByName = new Map(pages.map((page) => [page.name, page.slug]));
  const goals = goalsFor(pages, page.name);
  const markdown = (md: string) => (
    <div dangerouslySetInnerHTML={{ __html: renderMarkdown(md, { file: `content/${slug}.md`, slugByName }) }} />
  );

  return (
    <main>
      <p>
        <Link href="/">Math Map</Link>
      </p>
      <h1>{page.title}</h1>
      <p className="kind">
        {KIND_LABEL[page.kind]}
        {page.kind === "start" ? ": assumed" : " · Checked by Lean"}
      </p>
      {!page.approved && <p className="draft">Draft: not approved</p>}
      <KnownButton name={page.name} pageNames={pages.map((page) => page.name)} />

      <h2>Statement</h2>
      {markdown(page.statement)}
      <h2>Why it matters</h2>
      {markdown(page.why)}
      {page.proof && (
        <>
          <h2>{page.kind === "start" ? "Why we assume this" : "Proof"}</h2>
          {markdown(page.proof)}
        </>
      )}

      <details>
        <summary>
          {page.kind === "definition" ? "Formal definition" : page.kind === "start" ? "Formal statement" : "Formal proof"}
        </summary>
        <pre>
          <code>{page.source}</code>
        </pre>
      </details>

      <PageList title="To read the statement you need" names={page.statementDeps} byName={byName} />
      <PageList title="The proof uses" names={page.proofDeps} byName={byName} />
      <PageList title="Used by" names={page.usedBy} byName={byName} />

      {goals.length > 0 && (
        <>
          <h2>On the way to</h2>
          <ul>
            {goals.map((goal) => (
              <li key={goal.slug}>
                <Link href={`/goal/${goal.slug}`}>{goal.title}</Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {includeDrafts && page.mathlibUses.length > 0 && (
        <>
          <h2>Mathlib facts used</h2>
          <ul>
            {page.mathlibUses.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

function PageList({ title, names, byName }: { title: string; names: string[]; byName: Map<string, Page> }) {
  if (names.length === 0) return null;
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {names.map((name) => {
          // getSite() rejects a page whose dependency it does not return.
          const { slug, title } = byName.get(name)!;
          return (
            <li key={name}>
              <Link href={`/p/${slug}`}>{title}</Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
