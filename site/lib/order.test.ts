import { expect, test } from 'vitest'
import { readingOrder } from './order'
import type { Page } from './types'

const page = (name: string, title: string, statementDeps: string[] = [], proofDeps: string[] = []) =>
  ({ name, title, statementDeps, proofDeps }) as unknown as Page

const names = (pages: Page[]) => readingOrder(pages).map((p) => p.name)

const pages = [
  page('unique', 'The supremum is unique', ['sup'], ['bound']),
  page('sup', 'Supremum', ['bound']),
  page('bound', 'Upper bound'),
  page('abs', 'Absolute value'),
]

test('puts dependencies before dependents', () => {
  // By title: Absolute value, Supremum (which needs Upper bound first), The supremum is unique.
  expect(names(pages)).toEqual(['abs', 'bound', 'sup', 'unique'])
})

test('is deterministic regardless of input order', () => {
  expect(names([...pages].reverse())).toEqual(names(pages))
  expect(names([pages[2], pages[0], pages[3], pages[1]])).toEqual(names(pages))
})

test('ignores dependencies that are not in the list', () => {
  expect(names([page('a', 'A', ['gone'], ['also_gone'])])).toEqual(['a'])
})

test('throws on a cycle', () => {
  const cycle = [page('top', 'A', ['x']), page('x', 'B', [], ['y']), page('y', 'C', ['x'])]
  expect(() => readingOrder(cycle)).toThrow(/cycle: x, y, x$/)
})
