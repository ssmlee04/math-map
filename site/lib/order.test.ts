import { expect, test } from 'vitest'
import { readingOrder } from './order'
import type { Page } from './types'

const page = (name: string, order: number, statementDeps: string[] = [], proofDeps: string[] = []) =>
  ({ name, order, statementDeps, proofDeps }) as unknown as Page

const names = (pages: Page[]) => readingOrder(pages).map((p) => p.name)

const pages = [
  page('unique', 3, ['sup'], ['bound']),
  page('sup', 1, ['bound']),
  page('bound', 2),
  page('abs', 0),
]

test('puts dependencies before dependents', () => {
  // In source order: abs, sup (which needs bound first), unique.
  expect(names(pages)).toEqual(['abs', 'bound', 'sup', 'unique'])
})

test('breaks ties by source order', () => {
  const first = { ...page('z', 1), title: 'Z' }
  const second = { ...page('a', 2), title: 'A' }
  expect(names([first, second])).toEqual(['z', 'a'])
  expect(names([second, first])).toEqual(['z', 'a'])
})

test('is deterministic regardless of input order', () => {
  expect(names([...pages].reverse())).toEqual(names(pages))
  expect(names([pages[2], pages[0], pages[3], pages[1]])).toEqual(names(pages))
})

test('ignores dependencies that are not in the list', () => {
  expect(names([page('a', 0, ['gone'], ['also_gone'])])).toEqual(['a'])
})

test('throws on a cycle', () => {
  const cycle = [page('top', 0, ['x']), page('x', 1, [], ['y']), page('y', 2, ['x'])]
  expect(() => readingOrder(cycle)).toThrow(/cycle: x, y, x$/)
})
