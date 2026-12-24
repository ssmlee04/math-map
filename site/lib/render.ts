import type { Root } from 'hast'
import rehypeKatex from 'rehype-katex'
import rehypeStringify from 'rehype-stringify'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

/** Turns `page:<name>` links into `/p/<slug>`. */
function rehypePageLinks(slugByName: Map<string, string>) {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      const { href } = node.properties
      if (node.tagName !== 'a' || typeof href !== 'string' || !href.startsWith('page:')) return
      const name = href.slice('page:'.length)
      const slug = slugByName.get(name)
      if (!slug) throw new Error(`link to unknown page "${name}"`)
      node.properties.href = `/p/${slug}`
    })
  }
}

// Commands such as \href need trust. Left alone, KaTeX prints them in red without failing.
function refuseTrust(): never {
  throw new Error('this LaTeX command is not allowed')
}

/** Markdown with LaTeX to HTML. Raw HTML in the Markdown is dropped. */
export function renderMarkdown(md: string, ctx: { file: string; slugByName: Map<string, string> }): string {
  try {
    const result = unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypePageLinks, ctx.slugByName)
      // rehype-katex always sets throwOnError, but reports the error as a message and prints it in red.
      .use(rehypeKatex, { trust: refuseTrust })
      .use(rehypeStringify)
      .processSync(md)
    const failed = result.messages.find((message) => message.source === 'rehype-katex')
    if (failed) throw new Error(`cannot render math: ${(failed.cause as Error).message}`)
    return String(result)
  } catch (error) {
    throw new Error(`${ctx.file}: ${(error as Error).message}`, { cause: error })
  }
}
