import { readingOrder } from './order'
import type { Page } from './types'

/** The page `name` and everything beneath it through its dependencies, in reading order. */
export function closure(pages: Page[], name: string): Page[] {
  const byName = new Map(pages.map((page) => [page.name, page]))
  if (!byName.has(name)) throw new Error(`no page is named "${name}"`)

  const beneath = new Set<Page>()
  function visit(name: string) {
    const page = byName.get(name)
    if (!page || beneath.has(page)) return
    beneath.add(page)
    for (const dep of [...page.statementDeps, ...page.proofDeps]) visit(dep)
  }

  visit(name)
  return readingOrder(pages).filter((page) => beneath.has(page))
}

/** The goals that the page `name` is on the way to, itself included, in reading order. */
export function goalsFor(pages: Page[], name: string): Page[] {
  return readingOrder(pages).filter((page) => page.goal && closure(pages, page.name).some((p) => p.name === name))
}
