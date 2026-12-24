import type { Page } from './types'

/**
 * The pages so that each comes after every page it depends on: a depth-first walk from the pages
 * sorted by title, listing a page once its dependencies are listed.
 */
export function readingOrder(pages: Page[]): Page[] {
  const byTitle = [...pages].sort((a, b) => a.title.localeCompare(b.title, 'en') || a.name.localeCompare(b.name, 'en'))
  const order = new Set<Page>()
  const path: Page[] = []

  function visit(page: Page) {
    if (order.has(page)) return
    if (path.includes(page)) {
      const cycle = [...path.slice(path.indexOf(page)), page].map((p) => p.name)
      throw new Error(`pages depend on each other in a cycle: ${cycle.join(', ')}`)
    }
    path.push(page)
    const deps = new Set([...page.statementDeps, ...page.proofDeps])
    byTitle.filter((p) => deps.has(p.name)).forEach(visit)
    path.pop()
    order.add(page)
  }

  byTitle.forEach(visit)
  return [...order]
}
