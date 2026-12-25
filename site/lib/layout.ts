import type { ListItem } from './known'
import type { Kind } from './types'

/** A page of a goal's list; `order` is its place in the reading order. */
export interface MapItem extends ListItem { order: number }

export interface Edge { from: string; to: string }
export interface Point { x: number; y: number }
export interface MapNode { name: string; slug: string; title: string; kind: Kind; lines: string[]; x: number; y: number; w: number; h: number }
/** `points` run down from the foot of `from` to the head of `to`, going round any box on the way. */
export interface MapEdge extends Edge { points: Point[] }
export interface MapLayout { width: number; height: number; nodes: MapNode[]; edges: MapEdge[] }

/** Sizes in the units of the drawing, which are CSS pixels. `gap` is also the margin. */
export const MAP = { boxWidth: 140, padX: 8, padY: 14, line: 18, font: 14, gap: 16, rowGap: 56 }

/**
 * A generous width for `text` at `MAP.font`, so that a line measured to fit does fit: in Georgia
 * and its fallbacks no character is wider than what is counted for it here.
 */
export function textWidth(text: string): number {
  let ems = 0
  for (const char of text) ems += /[mwMW@—%]/.test(char) ? 1 : /[A-Z]/.test(char) ? 0.85 : /[0-9]/.test(char) ? 0.65 : 0.62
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

/** The x nearest to `want` at which a line can cross the row without passing behind a box. */
function freeX(row: MapNode[], want: number): number {
  const clearance = MAP.gap / 2
  let best = Infinity
  let left = -Infinity
  // The stretches of the row with no box: before each box, and after the last.
  for (const box of [...row, undefined]) {
    const x = Math.min(Math.max(want, left), box ? box.x - clearance : Infinity)
    if (Math.abs(x - want) < Math.abs(best - want)) best = x
    if (box) left = box.x + box.w + clearance
  }
  return best
}

/**
 * The map of a list. A page's row is the length of the longest dependency path beneath it, row 0
 * being at the bottom; a row keeps reading order and is centred.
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

  const rowWidth = (count: number) => count * (MAP.boxWidth + MAP.gap) - MAP.gap
  const width = Math.max(0, ...rows.map((row) => rowWidth(row.length))) + 2 * MAP.gap

  let top = MAP.gap
  const boxRows = rows.map((row) => {
    const wrapped = row.map((item) => wrapTitle(item.title))
    const h = Math.max(...wrapped.map((lines) => lines.length)) * MAP.line + 2 * MAP.padY
    const left = Math.round((width - rowWidth(row.length)) / 2)
    const boxes = row.map(({ name, slug, title, kind }, i): MapNode => {
      const x = left + i * (MAP.boxWidth + MAP.gap)
      return { name, slug, title, kind, lines: wrapped[i], x, y: top, w: MAP.boxWidth, h }
    })
    top += h + MAP.rowGap
    return boxes
  })

  const nodes = boxRows.flat()
  const place = new Map(boxRows.flatMap((row, i) => row.map((node) => [node.name, { node, row: i }] as const)))

  const edges = reduceEdges(items).map(({ from, to }): MapEdge => {
    const a = place.get(from)!
    const b = place.get(to)!
    const end = { x: b.node.x + b.node.w / 2, y: b.node.y }
    const points = [{ x: a.node.x + a.node.w / 2, y: a.node.y + a.node.h }]
    for (const row of boxRows.slice(a.row + 1, b.row)) {
      const last = points[points.length - 1]
      const { y, h } = row[0]
      const share = (y + h / 2 - last.y) / (end.y - last.y)
      const x = freeX(row, Math.round(last.x + (end.x - last.x) * share))
      points.push({ x, y }, { x, y: y + h })
    }
    points.push(end)
    return { from, to, points }
  })

  return { width, height: rows.length ? top - MAP.rowGap + MAP.gap : 0, nodes, edges }
}
