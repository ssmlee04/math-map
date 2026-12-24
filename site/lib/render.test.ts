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
    expect(() => render('[x](page:Nope)')).toThrow(/content\/a\.md.*unknown or unpublished page "Nope"/)
  })

  test.each([
    ['invalid LaTeX', '$\\frac{1$'],
    ['an unknown command', '$$\n\\nosuchcommand\n$$'],
    // KaTeX would otherwise print the command name in red without failing.
    ['a command that needs trust', '$\\href{https://example.com}{x}$'],
  ])('throws on %s, naming the file', (_, md) => {
    expect(() => render(md)).toThrow(/content\/a\.md/)
  })

  test.each(['Let $x be real.', 'Let $x$ and y$ be real.', '- **a $x**', '[a $x](page:IsSup)', 'It costs \\$5.'])(
    'throws on unmatched dollar sign, naming the file: %s',
    (md) => {
      expect(() => render(md)).toThrow(/content\/a\.md.*unmatched \$/)
    },
  )

  test('allows dollar signs inside code', () => {
    expect(render('Run `echo $HOME`.')).toContain('<code>echo $HOME</code>')
    expect(render('```\necho $HOME\n```')).toContain('echo $HOME')
    expect(render('    echo $HOME')).toContain('echo $HOME')
  })

  test('allows dollar signs inside math', () => {
    expect(render('It costs $$\\$5$$.')).toContain('class="katex"')
    expect(render('$$\n\\text{\\$5}\n$$')).toContain('class="katex-display"')
  })

  test('does not pass raw HTML through', () => {
    const html = render('before <script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\nafter')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).toContain('after')
  })

  test.each([
    ['[x](javascript:alert(1))'],
    ['[x](JavaScript:alert(1))'],
    ['[x](< javascript:alert(1)>)'],
    ['[x](<\u0001javascript:alert(1)>)'],
    ['[x](&#x09;javascript:alert(1))'],
    ['[x](vbscript:a)'],
    ['[x][j]\n\n[j]: javascript:alert(1)'],
    ['<javascript:alert(1)>'],
  ])('throws on javascript link, naming the file: %j', (md) => {
    expect(() => render(md)).toThrow(/content\/a\.md.*not allowed/)
  })

  test('throws on data link', () => {
    expect(() => render('[x](data:text/html,hi)')).toThrow(/content\/a\.md.*not allowed/)
  })

  test.each(['[x](/p/a)', '[x](p/a)'])('throws on relative link: %s', (md) => {
    expect(() => render(md)).toThrow(/content\/a\.md.*not allowed/)
  })

  test('throws on protocol-relative link', () => {
    expect(() => render('[x](//host/path)')).toThrow(/content\/a\.md.*not allowed/)
  })

  test('allows https and mailto links', () => {
    expect(render('[x](https://example.com)')).toContain('href="https://example.com"')
    expect(render('[x](HTTP://example.com)')).toContain('href="HTTP://example.com"')
    expect(render('[x](mailto:a@example.com)')).toContain('href="mailto:a@example.com"')
    expect(render('[x](#step-1)')).toContain('href="#step-1"')
  })

  test('throws on image', () => {
    expect(() => render('![x](https://example.com/a.png)')).toThrow(/content\/a\.md.*image/)
  })

  test('leaves ordinary links alone', () => {
    expect(render('[x](https://example.com/a)')).toContain('href="https://example.com/a"')
  })
})
