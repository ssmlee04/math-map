import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import type { ExportedPage, Problem, Prose } from './types'

/** The Lean names of the `page:` links in a Markdown string, in order, with duplicates. */
export function pageLinks(md: string): string[] {
  // Parsed as in `renderMarkdown`, so that exactly what becomes a link there counts here.
  const processor = unified().use(remarkParse).use(remarkMath).use(remarkRehype)
  const names: string[] = []
  visit(processor.runSync(processor.parse(md)), 'element', (node) => {
    const href = String(node.properties.href)
    if (node.tagName === 'a' && href.startsWith('page:')) names.push(href.slice('page:'.length))
  })
  return names
}

/** Where the links in the prose disagree with the dependencies that Lean extracted. */
export function linkProblems(page: ExportedPage, prose: Prose): Problem[] {
  const deps = new Set([...page.statementDeps, ...page.proofDeps])
  const inProof = pageLinks(prose.proof ?? '')
  const linked = new Set([...pageLinks(prose.statement), ...pageLinks(prose.why), ...inProof])

  const messages = [...deps]
    .filter((dep) => !linked.has(dep))
    .map((dep) => `page "${page.name}" depends on "${dep}" but never links to it`)
  // A starting point's "Why we assume this" is not checked by Lean, so it may link anywhere.
  if (prose.proofHeading === 'Proof') {
    for (const name of new Set(inProof)) {
      if (!deps.has(name)) {
        messages.push(`page "${page.name}" links to "${name}" in "## Proof", but its Lean declaration does not use it`)
      }
    }
  }
  return messages.map((message) => ({ file: prose.file, message }))
}
