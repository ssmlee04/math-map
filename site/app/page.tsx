import Link from "next/link";
import { getSite } from "@/lib/build-pages";
import { readingOrder } from "@/lib/order";
import { KIND_LABEL } from "@/lib/types";

export default function Home() {
  const { pages } = getSite();
  const areas = Map.groupBy(readingOrder(pages), (page) => page.area);

  return (
    <main>
      <h1>Math Map</h1>
      {pages.length === 0 && <p>No pages are published yet.</p>}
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
