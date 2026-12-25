import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import type { Graph, Problem, Prose } from './types'

export function loadGraph(path: string): Graph {
  return JSON.parse(readFileSync(path, 'utf8'))
}

// gray-matter picks its engine from the word after the opening `---`, and evaluates `---js`.
function refuseEngine(): never {
  throw new Error('only YAML is allowed')
}
const ENGINES = { javascript: refuseEngine, json: refuseEngine, coffee: refuseEngine }

const HEADINGS = ['Statement', 'Why it matters', 'Proof', 'Why we assume this']

/** The text under each `## ` heading, and a message for everything that would otherwise be lost. */
function sections(body: string): { section: Map<string, string>; errors: string[] } {
  const [preamble, ...parts] = body.split(/^## (.*)$/m)
  const section = new Map<string, string>()
  const errors: string[] = []
  if (preamble.trim()) errors.push('has text before the first "## " heading')
  for (let i = 0; i < parts.length; i += 2) {
    const heading = parts[i].trim()
    if (!HEADINGS.includes(heading)) errors.push(`has an unknown heading "## ${heading}" (use "###" inside a section)`)
    else if (section.has(heading)) errors.push(`repeats the heading "## ${heading}"`)
    section.set(heading, parts[i + 1].trim())
  }
  return { section, errors }
}

/**
 * A file with a problem is returned as unapproved, or not at all if it cannot be tied to a page.
 */
export function loadProse(dir: string): { prose: Prose[]; problems: Problem[] } {
  const prose: Prose[] = []
  const problems: Problem[] = []

  for (const name of readdirSync(dir).filter((name) => name.endsWith('.md')).sort()) {
    const file = join(dir, name)
    let parsed
    try {
      // Passing options also turns off gray-matter's cache, which returns a broken file without error the second time.
      parsed = matter(readFileSync(file, 'utf8'), { engines: ENGINES })
    } catch (error) {
      problems.push({ file, message: `cannot read the front matter: ${(error as Error).message}` })
      continue
    }

    const { data, content } = parsed
    const { section, errors } = sections(content)
    for (const key of ['lean', 'title', 'area']) {
      if (typeof data[key] !== 'string' || !data[key]) errors.push(`needs a text value for "${key}"`)
    }
    if (typeof data.approved !== 'boolean') errors.push('needs "approved" set to true or false')
    if (data.goal !== undefined && typeof data.goal !== 'boolean') errors.push('needs "goal" set to true or false')
    problems.push(...errors.map((message) => ({ file, message })))
    if (typeof data.lean !== 'string' || !data.lean) continue

    const headings = (['Proof', 'Why we assume this'] as const).filter((h) => section.has(h))
    prose.push({
      lean: data.lean,
      slug: name.slice(0, -'.md'.length),
      file,
      title: data.title,
      area: data.area,
      approved: data.approved === true && errors.length === 0,
      goal: data.goal === true,
      statement: section.get('Statement') ?? '',
      why: section.get('Why it matters') ?? '',
      proof: section.get(headings[0]),
      proofHeading: headings.length === 1 ? headings[0] : undefined,
    })
  }

  return { prose, problems }
}
