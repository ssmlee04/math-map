import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hashLeanSources } from './hash'
import { linkProblems } from './links'
import { loadGraph, loadProse } from './load'
import type { ExportedPage, Graph, Page, Problem, Prose } from './types'

function deps(page: ExportedPage): string[] {
  return [...new Set([...page.statementDeps, ...page.proofDeps])]
}

export function buildPages(
  graph: Graph,
  prose: Prose[],
  opts: { includeDrafts: boolean; currentHash: string },
): { pages: Page[]; problems: Problem[] } {
  const problems: Problem[] = []

  if (opts.currentHash !== graph.sourceHash) {
    problems.push({
      message: 'data/graph.json is stale: the Lean sources changed after it was exported. Run `node scripts/export.mjs`.',
    })
  }

  const exported = new Set(graph.pages.map((page) => page.name))
  const proseByName = new Map<string, Prose>()
  const fileBySlug = new Map<string, string>()
  for (const entry of prose) {
    const { file, slug, lean } = entry

    const sameSlug = fileBySlug.get(slug)
    if (sameSlug) problems.push({ file, message: `slug "${slug}" is already used by ${sameSlug}` })
    fileBySlug.set(slug, file)

    const samePage = proseByName.get(lean)
    if (!exported.has(lean)) {
      problems.push({ file, message: `no Lean page is named "${lean}"` })
    } else if (samePage) {
      problems.push({ file, message: `page "${lean}" already has prose in ${samePage.file}` })
    } else {
      proseByName.set(lean, entry)
    }
  }

  const pages: Page[] = []
  for (const page of graph.pages) {
    const entry = proseByName.get(page.name)
    if (!entry) {
      problems.push({ message: `page "${page.name}" has no prose file in content/` })
      continue
    }

    problems.push(...linkProblems(page, entry))

    const { lean, file, proofHeading, ...text } = entry
    const missing: string[] = []
    if (!text.statement) missing.push('## Statement')
    if (!text.why) missing.push('## Why it matters')
    const expected = page.kind === 'definition' ? undefined : page.kind === 'start' ? 'Why we assume this' : 'Proof'
    if (text.proof !== undefined && !proofHeading) {
      problems.push({ file, message: `page "${lean}" has both "## Proof" and "## Why we assume this"` })
    } else if (proofHeading && proofHeading !== expected) {
      const fix = expected ? `use "## ${expected}"` : 'have neither'
      problems.push({ file, message: `page "${lean}" is a ${page.kind} and must ${fix}, not "## ${proofHeading}"` })
    } else if (expected && !text.proof) {
      missing.push(`## ${expected}`)
    }
    for (const heading of missing) {
      problems.push({ file, message: `page "${lean}" is missing the "${heading}" section` })
    }

    const { statement: leanStatement, ...fromLean } = page
    if (opts.includeDrafts || text.approved) pages.push({ ...fromLean, leanStatement, ...text, usedBy: [] })
  }

  if (!opts.includeDrafts) {
    for (const page of pages) {
      for (const dep of deps(page)) {
        if (proseByName.get(dep)?.approved === false) {
          problems.push({
            file: proseByName.get(page.name)?.file,
            message: `approved page "${page.name}" depends on unapproved page "${dep}"`,
          })
        }
      }
    }
  }

  const byName = new Map(pages.map((page) => [page.name, page]))
  for (const page of pages) {
    for (const dep of deps(page)) byName.get(dep)?.usedBy.push(page.name)
  }

  return { pages, problems }
}

// The working directory is site/ under Next; tools may also be run from the repo root.
function repoRoot(): string {
  const cwd = process.cwd()
  return existsSync(join(cwd, 'site')) ? cwd : resolve(cwd, '..')
}

/** The pages of the real site. Throws if anything is wrong, so that a build cannot succeed. */
export function getSite({ root = repoRoot() }: { root?: string } = {}): { pages: Page[]; includeDrafts: boolean } {
  const includeDrafts = process.env.MATHMAP_DRAFTS === '1'
  if (includeDrafts && process.env.NODE_ENV === 'production') {
    throw new Error('Drafts cannot be included in a production build. Unset MATHMAP_DRAFTS, or use `pnpm preview`.')
  }

  const loaded = loadProse(join(root, 'content'))
  const built = buildPages(
    loadGraph(join(root, 'data', 'graph.json')),
    loaded.prose,
    {
      includeDrafts,
      currentHash: hashLeanSources(join(root, 'lean')),
    },
  )
  const problems = [...loaded.problems, ...built.problems]

  if (problems.length > 0) {
    const list = problems.map(({ file, message }) => (file ? `${file}: ${message}` : message))
    throw new Error(`Math Map content has problems:\n- ${list.join('\n- ')}`)
  }
  return { pages: built.pages, includeDrafts }
}
