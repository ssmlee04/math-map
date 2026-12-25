import { expect, test } from 'vitest'
import { isReady, nextPage, pageCount, remaining, unknownDependencies, type ListItem } from './known'

const item = (name: string, deps: string[] = []): ListItem => ({ name, slug: name, title: name, kind: 'lemma', deps })

const names = (items: ListItem[]) => items.map((i) => i.name)

// In reading order. `top` stands on everything but `side`.
const base = item('base')
const mid = item('mid', ['base'])
const side = item('side')
const top = item('top', ['mid'])
const list = [base, mid, side, top]

const known = (...names: string[]) => new Set(names)

test('remaining lists the pages that are not known, in order', () => {
  expect(names(remaining(list, known('mid')))).toEqual(['base', 'side', 'top'])
})

test('isReady is true when every dependency in the list is known', () => {
  expect(isReady(base, list, known())).toBe(true)
  expect(isReady(mid, list, known())).toBe(false)
  expect(isReady(mid, list, known('base'))).toBe(true)
  expect(isReady(item('loose', ['elsewhere']), list, known())).toBe(true)
})

test('nextPage is the first page that is not known', () => {
  expect(nextPage(list, known('base', 'side'))).toBe(mid)
})

test('unknownDependencies lists everything beneath that is not known', () => {
  // `base` is two steps down, and is found through the known `mid`.
  expect(names(unknownDependencies(top, list, known()))).toEqual(['base', 'mid'])
  expect(names(unknownDependencies(top, list, known('mid')))).toEqual(['base'])
})

test('ignores known names that are not in the list', () => {
  const stale = known('gone', 'also_gone')
  expect(remaining(list, stale)).toEqual(list)
  expect(nextPage(list, stale)).toBe(base)
  expect(isReady(mid, list, stale)).toBe(false)
  expect(names(unknownDependencies(top, list, stale))).toEqual(['base', 'mid'])
})

test('remaining is never longer than the list', () => {
  for (const set of [known(), known('gone'), known('base', 'mid', 'side', 'top', 'gone')]) {
    expect(remaining(list, set).length).toBeLessThanOrEqual(list.length)
  }
})

test('nextPage is undefined when everything is known', () => {
  expect(nextPage(list, known('base', 'mid', 'side', 'top'))).toBeUndefined()
})

test('isReady is false for a known page', () => {
  expect(isReady(base, list, known('base'))).toBe(false)
})

test('unknownDependencies excludes the page itself', () => {
  expect(unknownDependencies(base, list, known())).toEqual([])
  expect(names(unknownDependencies(mid, list, known()))).not.toContain('mid')
})

test('pageCount uses the singular for one page only', () => {
  expect([0, 1, 2].map(pageCount)).toEqual(['0 pages', '1 page', '2 pages'])
})
