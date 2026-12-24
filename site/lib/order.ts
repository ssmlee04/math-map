import type { Page } from './types'

/**
 * The pages so that each comes after every page it depends on: a depth-first walk from the pages
 * in source order, listing a page once its dependencies are listed.
 */
export function readingOrder(pages: Page[]): Page[] {
  const inSource = [...pages].sort((a, b) => a.order - b.order)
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
    inSource.filter((p) => deps.has(p.name)).forEach(visit)
    path.pop()
    order.add(page)
  }

  inSource.forEach(visit)
  return [...order]
}
