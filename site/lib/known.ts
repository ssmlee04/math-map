import type { Kind } from './types'

/**
 * What a client component is told about a page of a reading list. `deps` holds the pages of the
 * same list that it depends on directly. A `Page` carries the Lean source and all the prose, so it
 * stays on the server.
 */
export interface ListItem { name: string; slug: string; title: string; kind: Kind; deps: string[] }

// In all of these, `list` is in reading order, and names in `known` that are not in it do not count.

export function remaining<T extends Pick<ListItem, 'name'>>(list: T[], known: ReadonlySet<string>): T[] {
  return list.filter((item) => !known.has(item.name))
}

/** Not known, but everything it depends on directly is. */
export function isReady(item: ListItem, list: ListItem[], known: ReadonlySet<string>): boolean {
  return !known.has(item.name) && !list.some((other) => item.deps.includes(other.name) && !known.has(other.name))
}

export function nextPage(list: ListItem[], known: ReadonlySet<string>): ListItem | undefined {
  return list.find((item) => !known.has(item.name))
}

/** Everything strictly beneath `item`, however far down, that is not known. */
export function unknownDependencies(item: ListItem, list: ListItem[], known: ReadonlySet<string>): ListItem[] {
  const byName = new Map(list.map((other) => [other.name, other]))
  const beneath = new Set<ListItem>()
  function visit(name: string) {
    const dep = byName.get(name)
    if (!dep || beneath.has(dep)) return
    beneath.add(dep)
    dep.deps.forEach(visit)
  }

  item.deps.forEach(visit)
  return remaining(list, known).filter((other) => beneath.has(other))
}

export function pageCount(count: number): string {
  return count === 1 ? '1 page' : `${count} pages`
}
