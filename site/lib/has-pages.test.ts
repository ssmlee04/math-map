import { expect, test } from 'vitest'
import { hasPages } from '../../scripts/has-pages.mjs'

test.each([
  '@[page definition] def A := 1',
  '@[page  start] theorem a : True := trivial',
  '@[simp, page lemma] theorem a : True := trivial',
  '@[simp,\n  page theorem] theorem a : True := trivial',
  'attribute [page lemma] a',
  'attribute [simp, page lemma] a',
  '/-- Doc. -/ @[page lemma] theorem a : True := trivial',
])('finds the page in %j', (source) => {
  expect(hasPages(source)).toBe(true)
})

test.each([
  '-- @[page lemma] theorem a : True := trivial',
  'def a := 1 -- attribute [page lemma] a',
  '@[simp] theorem page : True := trivial',
  'syntax (name := page) &"page " (&"definition" <|> &"lemma") : attr',
])('finds no page in %j', (source) => {
  expect(hasPages(source)).toBe(false)
})
