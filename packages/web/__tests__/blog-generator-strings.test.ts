/**
 * The generator reads a post's strings exactly as JavaScript would: direction marks (U+200E,
 * U+200F, U+061C) written as characters or as `\u` escapes, and escaped quotes, round-trip into the
 * generated index unchanged, so it matches the parsed `post`.
 */
import { describe, expect, it } from 'vitest'
import { jsLiteral, readPostSummary, renderBlogIndexModule, unescapeJsString } from '@/scripts/generate-blog-index.mjs'

/** The post block evaluated as JavaScript: what the MDX module exports. */
function evaluatePost(source: string): { title: string; description: string } {
  const literal = source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1)
  return new Function(`return (${literal})`)() as { title: string; description: string }
}

const RLM = '‏'
const LRM = '‎'
const ALM = '؜'

describe('direction marks and escapes', () => {
  const source = [
    'export const post = {',
    `  title: 'Chrome،${RLM} Edge ${LRM}and\\u200F Firefox',`,
    `  description: 'نکتهٔ ${ALM}مهم: it\\'s \\u{1F600} \\x41\\\\ done',`,
    '}',
    '',
  ].join('\n')

  it('reads the same strings JavaScript evaluates', () => {
    const summary = readPostSummary(source)
    const post = evaluatePost(source)
    expect(summary.title).toBe(post.title)
    expect(summary.description).toBe(post.description)
    expect(summary.title).toContain(RLM)
    expect(summary.title).toContain(LRM)
    expect(summary.description).toContain(ALM)
    expect(summary.description).toContain("it's")
  })

  it('keeps the marks through the generated module', () => {
    const summary = readPostSummary(source)
    const generated = renderBlogIndexModule({ demo: { en: { file: 'en.mdx', words: 1, ...summary } } })
    const title = /title: ("(?:[^"\\]|\\.)*")/.exec(generated)![1]
    expect(JSON.parse(title)).toBe(summary.title)
  })

  it('resolves each escape form', () => {
    expect(unescapeJsString('\\u200F')).toBe(RLM)
    expect(unescapeJsString('\\u{61C}')).toBe(ALM)
    expect(unescapeJsString('\\x41\\n\\\\')).toBe('A\n\\')
    expect(unescapeJsString("\\'")).toBe("'")
  })
})

describe('unsafe characters in generated code', () => {
  const title = 'Tabs </script><script>alert(1)</script> line\u2028and\u2029para'
  const generated = renderBlogIndexModule({
    'demo<x>': { en: { file: 'en.mdx', words: 1, title, description: '<b>', published: '2026-01-01', images: [], tags: ['<t>'] } },
  })

  it('writes no raw <, >, U+2028 or U+2029', () => {
    // The module's types, comments and `load` arrows use `<`/`>`, so check only the values.
    const start = generated.indexOf('BlogSource>> = {') + 'BlogSource>> = {'.length
    const values = generated.slice(start, generated.indexOf('/** Annotation boxes')).replaceAll('() =>', '')
    expect(values).toContain('demo')
    expect(values).not.toMatch(/[<>\u2028\u2029]/)
    expect(generated).toContain('\\u003C/script\\u003E')
  })

  it('keeps each value the same once parsed', () => {
    const literal = /title: ("(?:[^"\\]|\\.)*")/.exec(generated)![1]
    expect(JSON.parse(literal)).toBe(title)
    expect(generated).toContain(`${jsLiteral('demo<x>')}: {`)
    expect(JSON.parse(jsLiteral('demo<x>'))).toBe('demo<x>')
  })
})
