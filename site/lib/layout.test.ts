import { describe, expect, test, vi } from 'vitest'
import { getSite } from './build-pages'
import { closure, toListItems } from './goals'
import { layoutMap, MAP, reduceEdges, textWidth, wrapTitle, type MapItem } from './layout'

/** A list in reading order, from each page's name and what it depends on. */
function list(deps: Record<string, string[]>): MapItem[] {
  return Object.entries(deps).map(([name, d], order) => ({ name, slug: name, title: name, kind: 'lemma', deps: d, order }))
}

type Layout = ReturnType<typeof layoutMap>
const nodeOf = (map: Layout, name: string) => map.nodes.find((node) => node.name === name)!

/** Everything that must hold of any map. */
function expectSound(items: MapItem[]) {
  const map = layoutMap(items)
  expect(map.nodes.map((node) => node.name).sort()).toEqual(items.map((item) => item.name).sort())
  for (const [i, a] of map.nodes.entries()) {
    expect(a.x).toBeGreaterThanOrEqual(0)
    expect(a.y).toBeGreaterThanOrEqual(0)
    expect(a.x + a.w).toBeLessThanOrEqual(map.width)
    expect(a.y + a.h).toBeLessThanOrEqual(map.height)
    // The title is all there, and inside the box.
    expect(a.lines.join('').replace(/ /g, '')).toBe(a.title.replace(/ /g, ''))
    for (const line of a.lines) expect(textWidth(line)).toBeLessThanOrEqual(a.w - 2 * MAP.padX)
    expect(a.lines.length * MAP.line + 2 * MAP.padY).toBeLessThanOrEqual(a.h)
    for (const b of map.nodes.slice(i + 1)) {
      const apart = a.x + a.w + MAP.gap <= b.x || b.x + b.w + MAP.gap <= a.x || a.y + a.h + MAP.gap <= b.y || b.y + b.h + MAP.gap <= a.y
      expect(apart, `${a.name} and ${b.name}`).toBe(true)
    }
  }
  for (const edge of map.edges) {
    const from = nodeOf(map, edge.from)
    const to = nodeOf(map, edge.to)
    expect(from.y + from.h).toBeLessThan(to.y)
    expect(edge.points[0]).toEqual({ x: from.x + from.w / 2, y: from.y + from.h })
    expect(edge.points.at(-1)).toEqual({ x: to.x + to.w / 2, y: to.y })
    for (const [i, q] of edge.points.slice(1).entries()) {
      const p = edge.points[i]
      // A line never goes up, and is drawn within the rectangle of its two ends.
      expect(q.y).toBeGreaterThanOrEqual(p.y)
      for (const box of map.nodes) {
        const behind =
          Math.min(p.x, q.x) < box.x + box.w && Math.max(p.x, q.x) > box.x && p.y < box.y + box.h && q.y > box.y
        expect(behind, `${edge.from} to ${edge.to} passes behind ${box.name}`).toBe(false)
      }
    }
  }
  return map
}

/** The list of every goal there is. Drafts count: a page need not be approved to be mapped. */
function realGoals() {
  vi.stubEnv('MATHMAP_DRAFTS', '1')
  const { pages } = getSite()
  vi.unstubAllEnvs()
  const goals = pages.filter((page) => page.goal).map((goal) => toListItems(closure(pages, goal.name)))
  expect(goals.length).toBeGreaterThan(0)
  return goals
}

test('removes an edge implied by a longer path', () => {
  expect(reduceEdges(list({ a: [], b: ['a'], c: ['b'], d: ['a', 'c'] }))).toEqual([
    { from: 'b', to: 'a' },
    { from: 'c', to: 'b' },
    { from: 'd', to: 'c' },
  ])
})

test('keeps edges that are not implied', () => {
  expect(reduceEdges(list({ a: [], b: [], c: ['a', 'b'] }))).toEqual([
    { from: 'c', to: 'a' },
    { from: 'c', to: 'b' },
  ])
})

test('puts pages with no dependencies in the bottom row', () => {
  const map = layoutMap(list({ a: [], b: ['a'], c: [], d: ['b'] }))
  const bottom = Math.max(...map.nodes.map((node) => node.y))
  expect(map.nodes.filter((node) => node.y === bottom).map((node) => node.name)).toEqual(['a', 'c'])
})

test('puts a page above everything it depends on', () => {
  // `top` depends on `low` directly as well as through two others.
  const map = layoutMap(list({ low: [], mid: ['low'], high: ['mid'], top: ['low', 'high'] }))
  const y = (name: string) => nodeOf(map, name).y
  expect([y('top'), y('high'), y('mid'), y('low')]).toEqual([...map.nodes.map((n) => n.y)].sort((a, b) => a - b))
  expect(new Set(map.nodes.map((n) => n.y)).size).toBe(4)
})

describe('on the real goals', () => {
  test('no two boxes overlap', () => {
    realGoals().forEach(expectSound)
  }, 30_000)

  test('every edge joins two nodes in the layout', () => {
    for (const items of realGoals()) {
      const map = layoutMap(items)
      const names = new Set(map.nodes.map((node) => node.name))
      expect(map.edges.length).toBeGreaterThan(0)
      for (const { from, to } of map.edges) expect(names.has(from) && names.has(to)).toBe(true)
    }
  }, 30_000)
})

test('is deterministic regardless of input order', () => {
  const items = list({ a: [], b: [], c: ['a'], d: ['a', 'b'], e: ['c', 'd', 'b'] })
  const map = layoutMap(items)
  expect(layoutMap([...items].reverse())).toEqual(map)
  expect(layoutMap([items[2], items[4], items[0], items[3], items[1]])).toEqual(map)
})

test('keeps reading order within a row', () => {
  const map = layoutMap(list({ z: [], a: [], m: [] }))
  expect([...map.nodes].sort((a, b) => a.x - b.x).map((node) => node.name)).toEqual(['z', 'a', 'm'])
})

describe('stress cases', () => {
  const many = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`)

  test('a row of 12 independent pages', () => {
    const map = expectSound(list(Object.fromEntries(many(12).map((name) => [name, []]))))
    expect(new Set(map.nodes.map((node) => node.y)).size).toBe(1)
    expect(map.edges).toEqual([])
  })

  test('a chain of 10', () => {
    const map = expectSound(list(Object.fromEntries(many(10).map((name, i) => [name, many(i)]))))
    expect(new Set(map.nodes.map((node) => node.y)).size).toBe(10)
    expect(map.edges).toHaveLength(9)
  })

  test('a diamond', () => {
    expect(expectSound(list({ a: [], b: ['a'], c: ['a'], d: ['a', 'b', 'c'] })).edges).toHaveLength(4)
  })

  test('a page with 8 dependents, and lines that skip rows', () => {
    const dependents = Object.fromEntries(many(8).map((name) => [name, ['base']]))
    expectSound(list({ base: [], ...dependents }))
    // A tower beside a wide row: every page of the row is reached from the top across several rows.
    const tower = { t0: [], t1: ['t0'], t2: ['t1'], t3: ['t2'] }
    const wide = Object.fromEntries(many(8).map((name) => [name, []]))
    expectSound(list({ ...wide, ...tower, top: [...many(8), 't3'] }))
  })

  test('a title of 60 characters', () => {
    const title = 'Monotonemonotonemonotone convergence of Bolzano–Weierstrass!'
    expect(title).toHaveLength(60)
    const [item] = list({ a: [] })
    const map = expectSound([{ ...item, title }])
    expect(map.nodes[0].lines.length).toBeGreaterThan(2)
  })

  test('a single-page list', () => {
    const map = expectSound(list({ only: [] }))
    expect(map.width).toBe(MAP.boxWidth + 2 * MAP.gap)
  })
})

test('wraps a title on spaces and after dashes, and keeps short words whole', () => {
  expect(wrapTitle('The Bolzano–Weierstrass theorem')).toEqual(['The Bolzano–', 'Weierstrass', 'theorem'])
  expect(wrapTitle('Open set')).toEqual(['Open set'])
})
