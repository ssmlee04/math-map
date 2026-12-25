import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getSite } from './build-pages'
import { loadProse } from './load'

let dir: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mathmap-load-'))
})

afterEach(() => {
  vi.restoreAllMocks()
  rmSync(dir, { recursive: true, force: true })
})

const front = { lean: 'a', title: 'T', area: 'R', approved: 'true', goal: undefined as string | undefined }
const body = '## Statement\ns\n## Why it matters\nw\n## Proof\np\n'

/** Writes `a.md` and loads it. */
function load(over: Partial<Record<keyof typeof front, string | undefined>> = {}, text = body) {
  const lines = Object.entries({ ...front, ...over })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`)
  writeFileSync(join(dir, 'a.md'), `---\n${lines.join('\n')}\n---\n${text}`)
  return loadProse(dir)
}

function expectOneProblem({ problems }: ReturnType<typeof loadProse>, part: string) {
  expect(problems).toHaveLength(1)
  expect(problems[0].file).toBe(join(dir, 'a.md'))
  expect(problems[0].message).toContain(part)
}

test('loads a well formed file without problems', () => {
  const { prose, problems } = load()
  expect(problems).toEqual([])
  expect(prose).toMatchObject([{ lean: 'a', title: 'T', area: 'R', approved: true, proof: 'p' }])
})

test('reports an unknown heading', () => {
  const result = load({}, `${body}## Case 2\nmore\n`)
  expectOneProblem(result, '## Case 2')
  expect(result.prose[0].approved).toBe(false)
})

test('reports a repeated heading', () => {
  const result = load({}, `${body}## Proof\nagain\n`)
  expectOneProblem(result, '## Proof')
  expect(result.prose[0].approved).toBe(false)
})

test('reports text before the first heading', () => {
  expectOneProblem(load({}, `Lost text.\n${body}`), 'before the first')
})

test('keeps deeper headings in the section text', () => {
  const { prose, problems } = load({}, `${body}### Case 1\none\n#### Detail\ntwo\n`)
  expect(problems).toEqual([])
  expect(prose[0].proof).toBe('p\n### Case 1\none\n#### Detail\ntwo')
})

test('reports malformed front matter, every time it is loaded', () => {
  expectOneProblem(load({ title: 'a: b' }), 'front matter')
  expectOneProblem(loadProse(dir), 'front matter')
})

for (const language of ['js', 'javascript']) {
  test(`reports ${language} front matter without running it`, () => {
    const marker = globalThis as { mathmapRan?: boolean }
    delete marker.mathmapRan
    const data = "{ lean: 'a', title: 'T', area: 'R', approved: true, ran: (globalThis.mathmapRan = true) }"
    writeFileSync(join(dir, 'a.md'), `---${language}\n${data}\n---\n${body}`)
    const result = loadProse(dir)
    const ran = marker.mathmapRan
    delete marker.mathmapRan
    expect(ran).toBeUndefined()
    expectOneProblem(result, 'front matter')
    expect(result.prose).toEqual([])
  })
}

test('reports json and coffee front matter', () => {
  for (const language of ['json', 'coffee']) {
    writeFileSync(join(dir, 'a.md'), `---${language}\n{"lean":"a","title":"T","area":"R","approved":true}\n---\n${body}`)
    expectOneProblem(loadProse(dir), 'front matter')
  }
})

for (const key of ['lean', 'title', 'area'] as const) {
  test(`reports a missing or non-string ${key}`, () => {
    expectOneProblem(load({ [key]: undefined }), `"${key}"`)
    expectOneProblem(load({ [key]: '12' }), `"${key}"`)
    expect(load({ [key]: '12' }).prose.filter((p) => p.approved)).toEqual([])
  })
}

test('reports an approved that is not a boolean', () => {
  expectOneProblem(load({ approved: undefined }), '"approved"')
  const result = load({ approved: '"true"' })
  expectOneProblem(result, '"approved"')
  expect(result.prose[0].approved).toBe(false)
})

test('reads the goal flag', () => {
  const { prose, problems } = load({ goal: 'true' })
  expect(problems).toEqual([])
  expect(prose[0].goal).toBe(true)
})

test('defaults goal to false', () => {
  const { prose, problems } = load()
  expect(problems).toEqual([])
  expect(prose[0].goal).toBe(false)
})

test('reports a non-boolean goal', () => {
  const result = load({ goal: '"true"' })
  expectOneProblem(result, '"goal"')
  expect(result.prose[0]).toMatchObject({ goal: false, approved: false })
})

test('getSite lists loader and page problems in one error', () => {
  for (const sub of ['site', 'data', 'content', 'lean']) mkdirSync(join(dir, sub))
  writeFileSync(join(dir, 'data', 'graph.json'), '{"sourceHash":"old","pages":[]}')
  writeFileSync(join(dir, 'content', 'bad.md'), '---\ntitle: a: b\n---\n')
  vi.spyOn(process, 'cwd').mockReturnValue(dir)
  expect(getSite).toThrow(/bad\.md: .*front matter[\s\S]*node scripts\/export\.mjs/)
})
