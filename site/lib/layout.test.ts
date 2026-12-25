import { describe, expect, test, vi } from 'vitest'
import { getSite } from './build-pages'
import { closure, toListItems } from './goals'
import { layoutMap, MAP, reduceEdges, textWidth, wrapTitle, type Curve, type MapItem, type Point } from './layout'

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
    // It leaves the foot of the one box and reaches the head of the other.
    const [start, end] = [edge.curves[0][0], edge.curves.at(-1)![3]]
    expect([start.y, end.y]).toEqual([from.y + from.h, to.y])
    expect(Math.abs(start.x - (from.x + from.w / 2))).toBeLessThan(from.w / 2)
    expect(Math.abs(end.x - (to.x + to.w / 2))).toBeLessThan(to.w / 2)
    for (const [i, curve] of edge.curves.entries()) {
      if (i > 0) expect(curve[0]).toEqual(edge.curves[i - 1][3])
      expect(curve[3], `${edge.from} to ${edge.to} has a curve of no length`).not.toEqual(curve[0])
    }
  }
  expectNoNaN(map)
  expectClearOfBoxes(map)
  expectDistinct(map)
  return map
}

/** A curve lies within the rectangle round its four points, so that rectangle must miss every box. */
function expectClearOfBoxes(map: Layout) {
  for (const { from, to, curves } of map.edges) {
    for (const curve of curves) {
      const xs = curve.map((p) => p.x)
      const ys = curve.map((p) => p.y)
      // A line never goes up.
      expect(curve[3].y).toBeGreaterThanOrEqual(curve[0].y)
      for (const box of map.nodes) {
        const behind =
          Math.min(...xs) < box.x + box.w && Math.max(...xs) > box.x && Math.min(...ys) < box.y + box.h && Math.max(...ys) > box.y
        expect(behind, `${from} to ${to} passes behind ${box.name}`).toBe(false)
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(0)
        expect(Math.max(...xs)).toBeLessThanOrEqual(map.width)
      }
    }
  }
}

/** Points along a line, about a pixel apart. */
function sample(curves: Curve[]): Point[] {
  return curves.flatMap(([p0, p1, p2, p3]) => {
    const steps = Math.max(1, Math.ceil(Math.abs(p3.x - p0.x) + Math.abs(p3.y - p0.y)))
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps
      const at = (k: 'x' | 'y') =>
        (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t ** 2 * p2[k] + t ** 3 * p3[k]
      return { x: at('x'), y: at('y') }
    })
  })
}

function expectNoNaN(map: Layout) {
  for (const { from, to, curves } of map.edges) {
    expect(sample(curves).some((p) => Number.isNaN(p.x) || Number.isNaN(p.y)), `${from} to ${to}`).toBe(false)
  }
}

/**
 * Two lines may be drawn together only if they start at the same box or end at the same box.
 * Others must keep 6px apart where both run straight down, and elsewhere may only cross.
 */
function overlaps(map: Layout): string[] {
  const NEAR = 2
  const CROSSING = 12
  const problems: string[] = []
  const lines = map.edges.map((edge) => {
    const points = sample(edge.curves)
    const cells = new Set(points.map((p) => `${Math.round(p.x / NEAR)},${Math.round(p.y / NEAR)}`))
    const upright = edge.curves.filter(([a, b, c, d]) => a.x === b.x && b.x === c.x && c.x === d.x)
    return { ...edge, points, cells, upright }
  })
  const near = (p: Point, cells: Set<string>) => {
    const x = Math.round(p.x / NEAR)
    const y = Math.round(p.y / NEAR)
    return [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => cells.has(`${x + dx},${y + dy}`)))
  }

  for (const [i, a] of lines.entries()) {
    for (const b of lines.slice(i + 1)) {
      if (a.from === b.from || a.to === b.to) continue
      const pair = `${a.from}→${a.to} and ${b.from}→${b.to}`
      for (const u of a.upright) {
        for (const v of b.upright) {
          const together = Math.min(u[3].y, v[3].y) - Math.max(u[0].y, v[0].y)
          if (together > 0 && Math.abs(u[0].x - v[0].x) < 6) problems.push(`${pair} run down side by side at x=${u[0].x}`)
        }
      }
      let run = 0
      let longest = 0
      for (const [k, p] of a.points.entries()) {
        const step = k ? Math.hypot(p.x - a.points[k - 1].x, p.y - a.points[k - 1].y) : 0
        run = near(p, b.cells) ? run + step : 0
        longest = Math.max(longest, run)
      }
      if (longest > CROSSING) problems.push(`${pair} are drawn over each other for ${Math.round(longest)}px`)
    }
  }
  return problems
}

function expectDistinct(map: Layout) {
  expect(overlaps(map)).toEqual([])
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

test('ignores a dependency that is not in the list', () => {
  expect(reduceEdges(list({ a: ['gone'], b: ['a', 'gone'] }))).toEqual([{ from: 'b', to: 'a' }])
})

test('counts no character narrower than Georgia draws it', () => {
  // Widths in em, measured in Georgia.
  const measured = { '&': 0.71, '–': 0.643, '+': 0.643, '=': 0.643, '<': 0.643, '−': 0.643, '×': 0.643, '≤': 0.643, '…': 0.807, H: 0.815, W: 0.976, m: 0.881, 'É': 0.653, 'Œ': 0.998 }
  for (const [char, ems] of Object.entries(measured)) expect(textWidth(char), char).toBeGreaterThanOrEqual(ems * MAP.font)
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

  test('edges do not pass through boxes', () => {
    realGoals().forEach((items) => expectClearOfBoxes(layoutMap(items)))
  }, 30_000)

  test('no two unrelated edges share a segment', () => {
    realGoals().forEach((items) => expectDistinct(layoutMap(items)))
  }, 30_000)

  test('sampled points are never NaN', () => {
    realGoals().forEach((items) => expectNoNaN(layoutMap(items)))
  }, 30_000)

  test('detects an unrelated line drawn exactly over another', () => {
    for (const items of realGoals()) {
      const map = layoutMap(items)
      for (const edge of map.edges) {
        const copy = { from: 'copy from', to: 'copy to', curves: edge.curves }
        const pair = `${edge.from}→${edge.to} and copy from→copy to`
        const problems = overlaps({ ...map, edges: [edge, copy] })
        expect(problems.some((p) => p.startsWith(`${pair} are drawn over each other`)), pair).toBe(true)
      }
    }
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

  test('lines that pass between the same two boxes', () => {
    // Three pages in the top row, each reaching a different page at the bottom past a row of two.
    expectSound(
      list({
        a: [], b: [], c: [],
        m: ['a'], n: ['b'],
        x: ['m', 'a'], y: ['n', 'b'], z: ['m', 'n', 'c'],
      }),
    )
  })

  test('lines that swap columns', () => {
    // Columns line up between two rows of the same length, and each page reaches across to the other.
    expectSound(list({ a: [], b: [], c: ['b'], d: ['a'], e: ['c', 'a'], f: ['d', 'b'] }))
  })

  test('many small random lists', () => {
    let seed = 1
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let round = 0; round < 150; round++) {
      const names = Array.from({ length: 4 + random(14) }, (_, i) => `p${i}`)
      expectSound(list(Object.fromEntries(names.map((name, i) => [name, names.slice(0, i).filter(() => random(4) === 0)]))))
    }
  }, 60_000)

  test('a title with an en dash and an ampersand', () => {
    const [item] = list({ a: [] })
    const map = expectSound([{ ...item, title: 'Sums & limits–a Cauchy–Schwarz & Hölder test' }])
    expect(map.nodes[0].lines.length).toBeGreaterThan(1)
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
