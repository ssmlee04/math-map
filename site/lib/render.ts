import type { Root } from 'hast'
import rehypeKatex from 'rehype-katex'
import rehypeStringify from 'rehype-stringify'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { SKIP, visit } from 'unist-util-visit'

// Besides `page:`. Anything else, such as `javascript:` or a relative path, is refused.
const ALLOWED_LINK = /^(https?:|mailto:|#)/i

/** Turns `page:<name>` links into `/p/<slug>`, and refuses images and other kinds of link. */
function rehypeLinks(slugByName: Map<string, string>) {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'img') throw new Error('images are not supported')
      if (node.tagName !== 'a') return
      const href = String(node.properties.href)
      if (ALLOWED_LINK.test(href)) return
      if (!href.startsWith('page:')) throw new Error(`link target "${href}" is not allowed`)
      const name = href.slice('page:'.length)
      const slug = slugByName.get(name)
      if (!slug) throw new Error(`link to unknown or unpublished page "${name}"`)
      node.properties.href = `/p/${slug}`
    })
  }
}

/** Refuses a `$` left over in the text. Until KaTeX runs, math is still in `code` elements. */
function rehypeUnmatchedDollar() {
  return (tree: Root) => {
    visit(tree, (node) => {
      if (node.type === 'element' && node.tagName === 'code') return SKIP
      if (node.type === 'text' && node.value.includes('$')) {
        throw new Error(`unmatched $ in "${node.value.trim()}"`)
      }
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
      .use(rehypeLinks, ctx.slugByName)
      .use(rehypeUnmatchedDollar)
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
