import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import type { Graph, Prose } from './types'

export function loadGraph(path: string): Graph {
  return JSON.parse(readFileSync(path, 'utf8'))
}

/** The text under each `## ` heading, keyed by heading. */
function sections(body: string): Map<string, string> {
  const parts = body.split(/^## (.*)$/m)
  const result = new Map<string, string>()
  for (let i = 1; i < parts.length; i += 2) {
    result.set(parts[i].trim(), parts[i + 1].trim())
  }
  return result
}

export function loadProse(dir: string): Prose[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => {
      const file = join(dir, name)
      const { data, content } = matter(readFileSync(file, 'utf8'))
      const section = sections(content)
      const headings = (['Proof', 'Why we assume this'] as const).filter((h) => section.has(h))
      return {
        lean: data.lean,
        slug: name.slice(0, -'.md'.length),
        file,
        title: data.title,
        area: data.area,
        approved: data.approved === true,
        statement: section.get('Statement') ?? '',
        why: section.get('Why it matters') ?? '',
        proof: section.get(headings[0]),
        proofHeading: headings.length === 1 ? headings[0] : undefined,
      }
    })
}
