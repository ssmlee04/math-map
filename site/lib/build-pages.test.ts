import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { buildPages, getSite } from './build-pages'
import { hashLeanSources } from './hash'
import { loadProse } from './load'
import { renderMarkdown } from './render'
import type { ExportedPage, Graph, Prose } from './types'

function exported(name: string, over: Partial<ExportedPage> = {}): ExportedPage {
  return {
    name,
    kind: 'lemma',
    statement: `Lean type of ${name}`,
    source: `theorem ${name}`,
    file: 'MathMap/A.lean',
    line: 1,
    order: 0,
    statementDeps: [],
    proofDeps: [],
    mathlibUses: [],
    ...over,
  }
}

function prose(lean: string, over: Partial<Prose> = {}): Prose {
  return {
    lean,
    slug: `slug-${lean}`,
    file: `content/slug-${lean}.md`,
    title: `Title of ${lean}`,
    area: 'Area',
    approved: true,
    goal: false,
    statement: 'Statement text',
    why: 'Why text',
    proof: 'Proof text',
    proofHeading: 'Proof',
    ...over,
  }
}

function graph(...pages: ExportedPage[]): Graph {
  return { sourceHash: 'hash', pages }
}

const drafts = { includeDrafts: true, currentHash: 'hash' }
const production = { includeDrafts: false, currentHash: 'hash' }

afterEach(() => vi.unstubAllEnvs())

test('joins graph and prose by lean name', () => {
  const { pages, problems } = buildPages(graph(exported('a')), [prose('a')], production)
  expect(problems).toEqual([])
  expect(pages).toEqual([
    {
      name: 'a',
      kind: 'lemma',
      statement: 'Statement text',
      leanStatement: 'Lean type of a',
      source: 'theorem a',
      file: 'MathMap/A.lean',
      line: 1,
      order: 0,
      statementDeps: [],
      proofDeps: [],
      mathlibUses: [],
      slug: 'slug-a',
      title: 'Title of a',
      area: 'Area',
      approved: true,
      goal: false,
      why: 'Why text',
      proof: 'Proof text',
      usedBy: [],
    },
  ])
})

test('reports prose with unknown lean name', () => {
  const { problems } = buildPages(graph(exported('a')), [prose('a'), prose('typo')], drafts)
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/slug-typo.md')
  expect(problems[0].message).toContain('typo')
})

test('reports page with no prose', () => {
  const { problems } = buildPages(graph(exported('lonely_page')), [], drafts)
  expect(problems).toHaveLength(1)
  expect(problems[0].message).toContain('lonely_page')
})

test('reports two prose files for one page', () => {
  const second = prose('a', { slug: 'other', file: 'content/other.md' })
  const { problems } = buildPages(graph(exported('a')), [prose('a'), second], drafts)
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/other.md')
  expect(problems[0].message).toContain('content/slug-a.md')
})

test('reports duplicate slugs', () => {
  const { problems } = buildPages(
    graph(exported('a'), exported('b')),
    [prose('a', { slug: 'same' }), prose('b', { slug: 'same' })],
    drafts,
  )
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/slug-b.md')
  expect(problems[0].message).toContain('same')
})

test('reports stale export', () => {
  const { problems } = buildPages(graph(exported('a')), [prose('a')], {
    includeDrafts: true,
    currentHash: 'changed',
  })
  expect(problems).toHaveLength(1)
  expect(problems[0].message).toContain('node scripts/export.mjs')
})

test('drops unapproved pages when includeDrafts is false', () => {
  const input = [prose('a'), prose('b', { approved: false })]
  const g = graph(exported('a'), exported('b'))
  expect(buildPages(g, input, production).pages.map((p) => p.name)).toEqual(['a'])
  expect(buildPages(g, input, drafts).pages.map((p) => p.name)).toEqual(['a', 'b'])
})

test('reports approved page depending on unapproved page', () => {
  const g = graph(
    exported('uses_statement', { statementDeps: ['draft_dep'] }),
    exported('uses_proof', { proofDeps: ['draft_dep'] }),
    exported('draft_dep'),
  )
  const statement = '[dep](page:draft_dep)'
  const input = [
    prose('uses_statement', { statement }),
    prose('uses_proof', { statement }),
    prose('draft_dep', { approved: false }),
  ]

  const { problems } = buildPages(g, input, production)
  expect(problems).toHaveLength(2)
  expect(problems[0].message).toContain('uses_statement')
  expect(problems[0].message).toContain('draft_dep')
  expect(problems[1].message).toContain('uses_proof')
  expect(problems[1].message).toContain('draft_dep')

  expect(buildPages(g, input, drafts).problems).toEqual([])
})

test('computes usedBy', () => {
  const g = graph(
    exported('base'),
    exported('by_statement', { statementDeps: ['base'], proofDeps: ['base'] }),
    exported('by_proof', { proofDeps: ['base'] }),
    exported('draft', { proofDeps: ['base'] }),
  )
  const input = [prose('base'), prose('by_statement'), prose('by_proof'), prose('draft', { approved: false })]
  const { pages } = buildPages(g, input, production)
  expect(pages.find((p) => p.name === 'base')?.usedBy).toEqual(['by_statement', 'by_proof'])
})

test('reports link problems', () => {
  const g = graph(exported('base'), exported('a', { proofDeps: ['base'] }))
  const { problems } = buildPages(g, [prose('base'), prose('a', { approved: false })], production)
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe('content/slug-a.md')
  expect(problems[0].message).toContain('"base"')
})

test('reports missing Statement or Why section', () => {
  const { problems } = buildPages(
    graph(exported('a'), exported('b')),
    [prose('a', { statement: '' }), prose('b', { why: '' })],
    drafts,
  )
  expect(problems.map((p) => p.file)).toEqual(['content/slug-a.md', 'content/slug-b.md'])
  expect(problems[0].message).toContain('## Statement')
  expect(problems[1].message).toContain('## Why it matters')
})

test('reports missing Proof section on a non-definition', () => {
  const kinds = ['lemma', 'theorem', 'start', 'definition'] as const
  const { problems } = buildPages(
    graph(...kinds.map((kind) => exported(kind, { kind }))),
    kinds.map((kind) => prose(kind, { proof: undefined, proofHeading: undefined })),
    drafts,
  )
  expect(problems.map((p) => p.file)).toEqual([
    'content/slug-lemma.md',
    'content/slug-theorem.md',
    'content/slug-start.md',
  ])
  expect(problems[0].message).toContain('## Proof')
  expect(problems[1].message).toContain('## Proof')
  expect(problems[2].message).toContain('## Why we assume this')
})

test('reports wrong proof heading for kind', () => {
  const assume = 'Why we assume this' as const
  const { problems } = buildPages(
    graph(
      exported('a_lemma'),
      exported('a_theorem', { kind: 'theorem' }),
      exported('a_start', { kind: 'start' }),
      exported('a_definition', { kind: 'definition' }),
      exported('assumed_definition', { kind: 'definition' }),
      exported('good_start', { kind: 'start' }),
    ),
    [
      prose('a_lemma', { proofHeading: assume }),
      prose('a_theorem', { proofHeading: assume }),
      prose('a_start'),
      prose('a_definition'),
      prose('assumed_definition', { proofHeading: assume }),
      prose('good_start', { proofHeading: assume }),
    ],
    drafts,
  )
  expect(problems.map((p) => p.file)).toEqual(
    ['a_lemma', 'a_theorem', 'a_start', 'a_definition', 'assumed_definition'].map((n) => `content/slug-${n}.md`),
  )
})

test('reports both proof headings', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mathmap-prose-'))
  writeFileSync(
    join(dir, 'a.md'),
    '---\nlean: a\ntitle: T\narea: R\napproved: false\n---\n## Statement\ns\n## Why it matters\nw\n## Proof\np\n## Why we assume this\nq\n',
  )
  const { problems } = buildPages(graph(exported('a')), loadProse(dir).prose, drafts)
  rmSync(dir, { recursive: true, force: true })
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe(join(dir, 'a.md'))
  expect(problems[0].message).toContain('both')
})

test('real content has no problems', () => {
  vi.stubEnv('MATHMAP_DRAFTS', '1')
  const graph: Graph = JSON.parse(readFileSync(join(process.cwd(), '..', 'data', 'graph.json'), 'utf8'))
  const { pages } = getSite()
  expect(pages).toHaveLength(graph.pages.length)
  expect(pages.map((page) => page.order).sort((a, b) => a - b)).toEqual([...pages.keys()])

  const slugByName = new Map(pages.map((page) => [page.name, page.slug]))
  for (const { slug, statement, why, proof = '' } of pages) {
    for (const md of [statement, why, proof]) renderMarkdown(md, { file: `content/${slug}.md`, slugByName })
  }
}, 30_000) // It renders every page.

describe('getSite', () => {
  let root: string

  /** Writes a site with one lemma per entry, whose value is the page's `approved`. */
  function writeSite(approved: Record<string, string>, sourceHash?: string) {
    root = mkdtempSync(join(tmpdir(), 'mathmap-site-'))
    for (const sub of ['data', 'content', 'lean']) mkdirSync(join(root, sub))
    const pages = Object.keys(approved).map((name) => exported(name))
    sourceHash ??= hashLeanSources(join(root, 'lean'))
    writeFileSync(join(root, 'data', 'graph.json'), JSON.stringify({ sourceHash, pages }))
    for (const [name, value] of Object.entries(approved)) {
      writeFileSync(
        join(root, 'content', `${name}.md`),
        `---\nlean: ${name}\ntitle: T\narea: R\napproved: ${value}\n---\n## Statement\ns\n## Why it matters\nw\n## Proof\np\n`,
      )
    }
  }

  const names = () => getSite({ root }).pages.map((page) => page.name)

  afterEach(() => rmSync(root, { recursive: true, force: true }))

  test.each(['development', 'production'])('excludes drafts when the flag is unset (%s)', (env) => {
    writeSite({ done: 'true', draft: 'false' })
    vi.stubEnv('NODE_ENV', env)
    vi.stubEnv('MATHMAP_DRAFTS', undefined)
    expect(names()).toEqual(['done'])
    expect(getSite({ root }).includeDrafts).toBe(false)
  })

  test('includes drafts in development when the flag is set', () => {
    writeSite({ done: 'true', draft: 'false' })
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('MATHMAP_DRAFTS', '1')
    expect(names()).toEqual(['done', 'draft'])
    expect(getSite({ root }).includeDrafts).toBe(true)
  })

  test('throws in production when the flag is set', () => {
    writeSite({ done: 'true' })
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('MATHMAP_DRAFTS', '1')
    expect(names).toThrow(/drafts cannot be included in a production build/i)
  })

  test('throws one error listing every problem', () => {
    writeSite({ a: 'maybe', b: 'perhaps' }, 'old')
    expect(names).toThrow(/a\.md: .*"approved"[\s\S]*b\.md: .*"approved"[\s\S]*node scripts\/export\.mjs/)
  })
})
