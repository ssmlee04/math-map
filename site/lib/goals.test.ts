import { expect, test } from 'vitest'
import { closure, goalsFor } from './goals'
import type { Page } from './types'

const page = (name: string, order: number, statementDeps: string[] = [], proofDeps: string[] = [], goal = false) =>
  ({ name, order, statementDeps, proofDeps, goal }) as unknown as Page

const names = (pages: Page[]) => pages.map((p) => p.name)

// `first` and `second` are goals sharing `base`. Listed out of reading order on purpose.
const pages = [
  page('second', 5, ['base'], ['other'], true),
  page('first', 4, ['mid'], ['lemma'], true),
  page('lemma', 3, ['base']),
  page('mid', 2, ['base']),
  page('other', 1),
  page('base', 0),
  page('loose', 6, ['first']),
]

test('closure contains the page and everything beneath it', () => {
  // `mid` is a statement dependency, `lemma` a proof dependency, `base` is two steps down.
  expect(names(closure(pages, 'first')).sort()).toEqual(['base', 'first', 'lemma', 'mid'])
})

test('closure is in reading order', () => {
  expect(names(closure(pages, 'first'))).toEqual(['base', 'mid', 'lemma', 'first'])
  expect(names(closure(pages, 'second'))).toEqual(['base', 'other', 'second'])
})

test('closure ignores dependencies that are not in the list', () => {
  expect(names(closure([page('a', 0, ['gone'], ['also_gone'])], 'a'))).toEqual(['a'])
})

test('closure throws on an unknown name', () => {
  expect(() => closure(pages, 'nowhere')).toThrow(/nowhere/)
})

test('goalsFor returns goals above a page', () => {
  expect(names(goalsFor(pages, 'base'))).toEqual(['first', 'second'])
  expect(names(goalsFor(pages, 'other'))).toEqual(['second'])
})

test('goalsFor includes the goal itself', () => {
  expect(names(goalsFor(pages, 'first'))).toEqual(['first'])
})

test('goalsFor is empty for a page beneath no goal', () => {
  expect(goalsFor(pages, 'loose')).toEqual([])
})
