import { expect, test } from 'vitest'
import { linkProblems, pageLinks } from './links'
import type { ExportedPage, Prose } from './types'

const page: ExportedPage = {
  name: 'a',
  kind: 'lemma',
  statement: 'Lean type of a',
  source: 'theorem a',
  file: 'MathMap/A.lean',
  line: 1,
  order: 0,
  statementDeps: ['in_statement'],
  proofDeps: ['in_proof'],
  mathlibUses: [],
}

function prose(over: Partial<Prose> = {}): Prose {
  return {
    lean: 'a',
    slug: 'a',
    file: 'content/a.md',
    title: 'T',
    area: 'Area',
    approved: true,
    goal: false,
    statement: '[s](page:in_statement)',
    why: 'Why text',
    proof: '[p](page:in_proof)',
    proofHeading: 'Proof',
    ...over,
  }
}

test('extracts page links in order', () => {
  const md = [
    'See [one](page:b) and [two](page:a), [web](https://example.com).',
    '- [again](page:b)',
    'A [reference][r] link and <page:auto>.',
    '[r]: page:c',
  ].join('\n\n')
  expect(pageLinks(md)).toEqual(['b', 'a', 'b', 'c', 'auto'])
})

test('ignores links inside code', () => {
  const md = '`[a](page:a)`\n\n```\n[b](page:b)\n```\n\n$[c](page:c)$\n\n$$\n[d](page:d)\n$$\n'
  expect(pageLinks(md)).toEqual([])
})

test('reports a dependency that is never linked', () => {
  const problems = linkProblems(page, prose({ statement: 'No link' }))
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/a.md')
  expect(problems[0].message).toContain('"in_statement"')
})

test('reports a proof link that is not a dependency', () => {
  const proof = '[p](page:in_proof), [x](page:extra) and [x again](page:extra)'
  const problems = linkProblems(page, prose({ proof }))
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/a.md')
  expect(problems[0].message).toContain('"extra"')
})

test('allows extra links outside the proof', () => {
  const extra = '[x](page:extra)'
  const statement = `[s](page:in_statement) ${extra}`
  expect(linkProblems(page, prose({ statement, why: extra }))).toEqual([])
  const assumed = `[p](page:in_proof) ${extra}`
  expect(linkProblems(page, prose({ proof: assumed, proofHeading: 'Why we assume this' }))).toEqual([])
})

test('allows a dependency linked only in the statement', () => {
  const statement = '[s](page:in_statement) [p](page:in_proof)'
  expect(linkProblems(page, prose({ statement, proof: 'No link' }))).toEqual([])
})
