import type { ListItem } from './known'
import type { Kind } from './types'

/** A page of a goal's list; `order` is its place in the reading order. */
export interface MapItem extends ListItem { order: number }

export interface Edge { from: string; to: string }
export interface Point { x: number; y: number }
export interface MapNode { name: string; slug: string; title: string; kind: Kind; lines: string[]; x: number; y: number; w: number; h: number }
/** A cubic Bézier: start, two control points, end. */
export type Curve = [Point, Point, Point, Point]
/** `curves` run down from the foot of `from` to the head of `to`, going round any box on the way. */
export interface MapEdge extends Edge { curves: Curve[] }
export interface MapLayout { width: number; height: number; nodes: MapNode[]; edges: MapEdge[] }

/**
 * Sizes in the units of the drawing, which are CSS pixels. `gap` is the least between two boxes and
 * also the margin, `rowGap` the least between two rows; `lane` is the distance between lines that
 * run side by side, and `stub` the least a line runs straight from or to a box before turning.
 */
export const MAP = { boxWidth: 140, padX: 8, padY: 14, line: 18, font: 14, gap: 16, rowGap: 48, lane: 8, stub: 16 }

/**
 * A generous width for `text` at `MAP.font`. Each printable ASCII character, and each of – − × ≤ ≥ ≠,
 * counts at least as wide as Georgia draws it. Anything else, such as … — ’ or an accented letter,
 * counts a full em.
 */
export function textWidth(text: string): number {
  let ems = 0
  for (const char of text) {
    if (/[mwMW@]/.test(char)) ems += char === 'w' ? 0.75 : 1
    else if (/[A-Z%]/.test(char)) ems += 0.85
    else if (char === '&') ems += 0.75
    else if (/[0-9#+<=>^_~–−×≤≥≠]/.test(char)) ems += 0.65
    else ems += /[ -~]/.test(char) ? 0.62 : 1
  }
  return ems * MAP.font
}

/** The lines of a box. Breaks on spaces and after dashes, and inside a word only if it must. */
export function wrapTitle(title: string): string[] {
  const room = MAP.boxWidth - 2 * MAP.padX
  const lines: string[] = []
  let line = ''
  for (const word of title.split(/\s+/).filter(Boolean)) {
    let space = line ? ' ' : ''
    for (let piece of word.split(/(?<=[-–—])/)) {
      if (line && textWidth(line + space + piece) > room) {
        lines.push(line)
        line = space = ''
      }
      while (textWidth(piece) > room) {
        let end = piece.length - 1
        while (textWidth(piece.slice(0, end)) > room) end--
        lines.push(piece.slice(0, end))
        piece = piece.slice(end)
      }
      line += space + piece
      space = ''
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * The dependencies within `list`, without those implied by a longer path: if `a` depends on `b`
 * and `b` on `c`, a line from `a` to `c` says nothing new.
 */
export function reduceEdges(list: ListItem[]): Edge[] {
  const byName = new Map(list.map((item) => [item.name, item]))
  const cache = new Map<string, Set<string>>()

  /** Everything strictly beneath the page. */
  function beneath(name: string): Set<string> {
    let found = cache.get(name)
    if (!found) {
      found = new Set()
      cache.set(name, found)
      for (const dep of byName.get(name)?.deps ?? []) {
        if (!byName.has(dep)) continue
        found.add(dep)
        beneath(dep).forEach((further) => found!.add(further))
      }
    }
    return found
  }

  return list
    .flatMap(({ name, deps }) =>
      deps
        .filter((dep) => byName.has(dep) && !deps.some((other) => other !== dep && beneath(other).has(dep)))
        .map((dep) => ({ from: name, to: dep })),
    )
    .sort((a, b) => a.from.localeCompare(b.from, 'en') || a.to.localeCompare(b.to, 'en'))
}

// The room a line keeps from a box it passes.
const CLEAR = MAP.gap / 2

/** Where a line passes through a row: in slot `i`, left of the row's box `i` (or right of them all). */
interface Passage { edge: number; row: number; slot: number; x: number }

/** The stretch with no box, of boxes starting at `lefts`, that is nearest to `want`. */
function nearestSlot(lefts: number[], want: number): number {
  let slot = 0
  let nearest = Infinity
  for (let i = 0; i <= lefts.length; i++) {
    const from = i ? lefts[i - 1] + MAP.boxWidth + CLEAR : -Infinity
    const to = i < lefts.length ? lefts[i] - CLEAR : Infinity
    const away = Math.abs(Math.min(Math.max(want, from), to) - want)
    if (away < nearest) [slot, nearest] = [i, away]
  }
  return slot
}

/**
 * Sets the x of the lines passing through one slot. Lines to the same page share a lane; others get
 * a lane each, ordered by where they are heading, so that they cross as little as possible.
 */
function lanes(passages: Passage[], target: (edge: number) => string): { x: number; passages: Passage[] }[] {
  const groups = new Map<string, Passage[]>()
  for (const passage of passages) {
    const key = target(passage.edge)
    groups.set(key, [...(groups.get(key) ?? []), passage])
  }
  return [...groups.values()]
    .map((passages) => ({ x: passages.reduce((sum, p) => sum + p.x, 0) / passages.length, passages }))
    .sort((a, b) => a.x - b.x)
}

/** A line's way through the gap under row `space`: down at `top`, across, and down at `bottom`. */
interface Piece { edge: number; space: number; top: number; bottom: number }

/**
 * The levels of the pieces of one gap, from the top down, and for each piece the levels it runs
 * across at. Pieces from the same page share a level. A piece that comes down where another goes
 * on down must turn above it. Where two need that of each other, one crosses in two steps.
 */
function channels(pieces: Piece[], edges: Edge[]): { count: number; of: Map<Piece, { level: number; x: number }[]> } {
  const bySource = new Map<string, Piece[]>()
  for (const piece of pieces) {
    if (piece.top === piece.bottom) continue
    const { from } = edges[piece.edge]
    bySource.set(from, [...(bySource.get(from) ?? []), piece])
  }
  // Heading right, the further right a line starts the higher it turns, and heading left the other
  // way about, so that nested lines do not cross.
  const rank = (group: Piece[]) => (group.reduce((sum, p) => sum + p.bottom - p.top, 0) > 0 ? -group[0].top : group[0].top)
  const waiting = [...bySource.values()].sort((a, b) => rank(a) - rank(b))

  const unrelated = (a: Piece, b: Piece) => edges[a.edge].from !== edges[b.edge].from && edges[a.edge].to !== edges[b.edge].to
  const mustFollow = (later: Piece, earlier: Piece) => unrelated(later, earlier) && Math.abs(earlier.top - later.bottom) < 6

  const of = new Map<Piece, { level: number; x: number }[]>()
  const last: Piece[] = []
  const taken = pieces.flatMap((p) => [p.top, p.bottom])
  let count = 0
  while (waiting.length) {
    let next = waiting.findIndex((group) => group.every((p) => !waiting.some((other) => other !== group && other.some((q) => mustFollow(p, q)))))
    if (next < 0) {
      // They wait on each other. One goes now to a clear x, and finishes under all the rest.
      next = 0
      for (const piece of waiting[next]) {
        let x = Math.round((piece.top + piece.bottom) / 2)
        while (taken.some((other) => Math.abs(other - x) < 6)) x++
        taken.push(x)
        of.set(piece, [{ level: count, x }])
        last.push(piece)
      }
    } else {
      for (const piece of waiting[next]) of.set(piece, [{ level: count, x: piece.bottom }])
    }
    waiting.splice(next, 1)
    count++
  }
  for (const piece of last) of.get(piece)!.push({ level: count++, x: piece.bottom })
  return { count, of }
}

function straight(p: Point, q: Point): Curve {
  return [p, p, q, q]
}

/** The curves from `start`, turning across at each level in turn, with rounded corners. */
function turns(start: Point, levels: { x: number; y: number }[], endY: number): Curve[] {
  const curves: Curve[] = []
  let at = start
  for (const { x, y } of levels) {
    const side = Math.sign(x - at.x)
    const r = Math.min(MAP.lane - 2, Math.abs(x - at.x) / 2)
    const down = { x: at.x, y: y - r }
    const across = { x: at.x + side * r, y }
    const along = { x: x - side * r, y }
    const after = { x, y: y + r }
    curves.push(straight(at, down), [down, { x: at.x, y }, { x: at.x, y }, across])
    curves.push(straight(across, along), [along, { x, y }, { x, y }, after])
    at = after
  }
  curves.push(straight(at, { x: at.x, y: endY }))
  // A short way across is all corner, with nothing straight between.
  return curves.filter(([from, , , to]) => from.x !== to.x || from.y !== to.y)
}

/**
 * The map of a list. A page's row is the length of the longest dependency path beneath it, row 0
 * being at the bottom; a row keeps reading order and is centred. Lines that skip rows pass between
 * boxes in lanes, and the boxes move apart to make room for them. Between rows each line runs across
 * at a level of its own. So two lines are drawn together only if they start or end at the same box.
 */
export function layoutMap(list: MapItem[]): MapLayout {
  const items = [...list].sort((a, b) => a.order - b.order)
  const byName = new Map(items.map((item) => [item.name, item]))
  const levels = new Map<string, number>()
  function level(item: MapItem): number {
    let found = levels.get(item.name)
    if (found === undefined) {
      found = Math.max(-1, ...item.deps.flatMap((dep) => (byName.has(dep) ? [level(byName.get(dep)!)] : []))) + 1
      levels.set(item.name, found)
    }
    return found
  }

  // From the top of the drawing down.
  const rows: MapItem[][] = []
  for (const item of items) (rows[level(item)] ??= []).push(item)
  rows.reverse()
  const place = new Map(rows.flatMap((row, r) => row.map((item, i) => [item.name, { row: r, column: i }] as const)))

  let bottom = MAP.gap
  const bands = rows.map((row) => {
    const lines = row.map((item) => wrapTitle(item.title))
    const h = Math.max(...lines.map((l) => l.length)) * MAP.line + 2 * MAP.padY
    // A first placing, to choose the lines' ways by; the gaps grow to fit the lines below.
    const band = { y: bottom, h, lines }
    bottom += h + MAP.rowGap
    return band
  })

  /** The left edges of a row's boxes, centred on x = 0, with the given widths between them. */
  function spread(gaps: number[]): number[] {
    let x = -Math.round((gaps.reduce((sum, gap) => sum + gap, (gaps.length + 1) * MAP.boxWidth)) / 2)
    return [0, ...gaps].map((gap) => {
      x += gap
      const left = x
      x += MAP.boxWidth
      return left
    })
  }

  const edges = reduceEdges(items)
  /** The ends of a line, and where it passes through each row between, on a straight course. */
  function route(lefts: number[][], { from, to }: Edge, edge: number) {
    const a = place.get(from)!
    const b = place.get(to)!
    const start = { x: lefts[a.row][a.column] + MAP.boxWidth / 2, y: bands[a.row].y + bands[a.row].h }
    const end = { x: lefts[b.row][b.column] + MAP.boxWidth / 2, y: bands[b.row].y }
    const passages: Passage[] = []
    for (let row = a.row + 1; row < b.row; row++) {
      const x = start.x + ((end.x - start.x) * (bands[row].y + bands[row].h / 2 - start.y)) / (end.y - start.y)
      passages.push({ edge, row, slot: nearestSlot(lefts[row], x), x })
    }
    return { start, end, passages }
  }

  // Choose each line's way with the boxes close together, then move them apart to fit the lanes.
  const close = rows.map((row) => spread(Array(row.length - 1).fill(MAP.gap)))
  const slots = edges.map((edge, i) => route(close, edge, i).passages.map((p) => p.slot))
  const target = (edge: number) => edges[edge].to
  const slotted = (routes: ReturnType<typeof route>[]) =>
    rows.map((row, r) => {
      const through = routes.flatMap((route, e) =>
        route.passages.filter((p) => p.row === r).map((p) => ({ ...p, slot: slots[e][p.row - place.get(edges[e].from)!.row - 1] })),
      )
      return Array.from({ length: row.length + 1 }, (_, slot) => lanes(through.filter((p) => p.slot === slot), target))
    })

  const first = slotted(edges.map((edge, i) => route(close, edge, i)))
  const lefts = rows.map((row, r) =>
    spread(row.slice(1).map((_, i) => Math.max(MAP.gap, 2 * CLEAR + (first[r][i + 1].length - 1) * MAP.lane))),
  )
  const routes = edges.map((edge, i) => route(lefts, edge, i))

  // The x of each line in each row it passes.
  const across = edges.map(() => new Map<number, number>())
  slotted(routes).forEach((row, r) =>
    row.forEach((groups, slot) => {
      const set = (i: number, x: number) => groups[i].passages.forEach((p) => across[p.edge].set(r, Math.round(x)))
      if (slot === 0) {
        // Left of every box: as near the straight course as the lanes nearer the box allow.
        let x = lefts[r][0] - CLEAR + MAP.lane
        for (let i = groups.length - 1; i >= 0; i--) set(i, (x = Math.min(groups[i].x, x - MAP.lane)))
      } else if (slot === rows[r].length) {
        let x = lefts[r][slot - 1] + MAP.boxWidth + CLEAR - MAP.lane
        for (let i = 0; i < groups.length; i++) set(i, (x = Math.max(groups[i].x, x + MAP.lane)))
      } else {
        const middle = (lefts[r][slot - 1] + MAP.boxWidth + lefts[r][slot]) / 2
        groups.forEach((_, i) => set(i, middle + (i - (groups.length - 1) / 2) * MAP.lane))
      }
    }),
  )

  // The pieces of each line, gap by gap.
  const xs = routes.map(({ start, end, passages }, e) => [start.x, ...passages.map((p) => across[e].get(p.row)!), end.x])
  const pieces: Piece[] = xs.flatMap((line, edge) => {
    const row = place.get(edges[edge].from)!.row
    return line.slice(1).map((bottom, i) => ({ edge, space: row + i, top: line[i], bottom }))
  })

  // Where a line meets a box, move off the middle if an unrelated line would otherwise run along it.
  const OFFSETS = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((step) => step * MAP.lane)
  const clear = (x: number, others: number[]) => x + (OFFSETS.find((off) => others.every((o) => Math.abs(o - x - off) >= 6)) ?? 0)
  const leaves = (p: Piece) => p.space === place.get(edges[p.edge].from)!.row
  const lands = (p: Piece) => p.space === place.get(edges[p.edge].to)!.row - 1
  /** Whether some line from `from` could run along a line landing on `to`, and they are unrelated. */
  const clash = (from: string, to: string, other: string) =>
    other !== from && edges.some((edge) => edge.from === from && edge.to !== to)
  for (const name of new Set(edges.map((edge) => edge.from))) {
    const own = pieces.filter((p) => leaves(p) && edges[p.edge].from === name)
    const others = pieces.filter((p) => p.space === own[0].space && !lands(p) && clash(name, edges[p.edge].to, edges[p.edge].from))
    const x = clear(own[0].top, others.map((p) => p.bottom))
    own.forEach((p) => (p.top = x))
  }
  for (const name of new Set(edges.map((edge) => edge.to))) {
    const own = pieces.filter((p) => lands(p) && edges[p.edge].to === name)
    const others = pieces.filter((p) => p.space === own[0].space && clash(edges[p.edge].from, name, ''))
    const x = clear(own[0].bottom, others.map((p) => p.top))
    own.forEach((p) => (p.bottom = x))
  }

  // Now that the gaps between rows are known to hold so many levels, place the rows.
  const gaps = rows.slice(1).map((_, space) => channels(pieces.filter((p) => p.space === space), edges))
  let y = MAP.gap
  const tops = bands.map((band, r) => {
    const top = y
    const gap = gaps[r] && Math.max(MAP.rowGap, 2 * MAP.stub + (gaps[r].count - 1) * MAP.lane)
    y += band.h + (gap ?? MAP.gap)
    return { top, gap }
  })

  const curves = edges.map((_, e) =>
    pieces
      .filter((p) => p.edge === e)
      .flatMap((piece) => {
        const { space, top, bottom } = piece
        const from = tops[space].top + bands[space].h
        const to = tops[space + 1].top
        const { count, of } = gaps[space]
        const first = from + Math.round((to - from - (count - 1) * MAP.lane) / 2)
        const levels = (of.get(piece) ?? []).map(({ level, x }) => ({ x, y: first + level * MAP.lane }))
        const drawn = turns({ x: top, y: from }, levels, to)
        // Down past the next row's boxes.
        if (!lands(piece)) drawn.push(straight({ x: bottom, y: to }, { x: bottom, y: to + bands[space + 1].h }))
        return drawn
      }),
  )

  // Widen the drawing to take everything in, keeping x = 0 in the middle.
  const reach = Math.max(
    0,
    ...lefts.flatMap((row) => [-row[0], row[row.length - 1] + MAP.boxWidth]),
    ...curves.flat(2).map((p) => Math.abs(p.x)),
  )
  const middle = reach + MAP.gap
  const moved = (p: Point) => ({ x: p.x + middle, y: p.y })

  const nodes = rows.flatMap((row, r) =>
    row.map(({ name, slug, title, kind }, i): MapNode => {
      const { h, lines } = bands[r]
      return { name, slug, title, kind, lines: lines[i], x: lefts[r][i] + middle, y: tops[r].top, w: MAP.boxWidth, h }
    }),
  )

  return {
    width: 2 * middle,
    height: rows.length ? y : 0,
    nodes,
    edges: edges.map(({ from, to }, e) => ({ from, to, curves: curves[e].map((curve) => curve.map(moved) as Curve) })),
  }
}
