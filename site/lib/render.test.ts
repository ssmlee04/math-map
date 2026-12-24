import { describe, expect, test } from 'vitest'
import { renderMarkdown } from './render'

const ctx = { file: 'content/a.md', slugByName: new Map([['IsSup', 'supremum']]) }
const render = (md: string) => renderMarkdown(md, ctx)

describe('renderMarkdown', () => {
  test('renders inline and display math', () => {
    expect(render('Let $x \\le b$.')).toContain('class="katex"')
    expect(render('$$\nx \\le b\n$$')).toContain('class="katex-display"')
  })

  test('rewrites page links', () => {
    expect(render('[x](page:IsSup)')).toContain('href="/p/supremum"')
    expect(render('[x][s]\n\n[s]: page:IsSup')).toContain('href="/p/supremum"')
  })

  test('throws on unknown page link, naming the file', () => {
    expect(() => render('[x](page:Nope)')).toThrow(/content\/a\.md.*Nope/)
  })

  test.each([
    ['invalid LaTeX', '$\\frac{1$'],
    ['an unknown command', '$$\n\\nosuchcommand\n$$'],
    // KaTeX would otherwise print the command name in red without failing.
    ['a command that needs trust', '$\\href{https://example.com}{x}$'],
  ])('throws on %s, naming the file', (_, md) => {
    expect(() => render(md)).toThrow(/content\/a\.md/)
  })

  test('does not pass raw HTML through', () => {
    const html = render('before <script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\nafter')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).toContain('after')
  })

  test('leaves ordinary links alone', () => {
    expect(render('[x](https://example.com/a)')).toContain('href="https://example.com/a"')
  })
})
