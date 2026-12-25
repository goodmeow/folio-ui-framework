import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const feedbackCss = ((css) => {
  const start = css.indexOf('.folio-badge')
  if (start === -1) throw new Error('Missing start marker: .folio-badge')
  const end = css.indexOf('/* Shell */', start)
  if (end === -1) throw new Error('Missing end marker: /* Shell */')
  return css.slice(start, end)
})(componentsCss)

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('feedback primitives styles', () => {
  it('defines badge, tooltip, and trigger classes', () => {
    expect(feedbackCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-badge',
      '.folio-badge--gift',
      '.folio-badge--sub',
      '.folio-badge--follow',
      '.folio-badge--share',
      '.folio-badge--join',
      '.folio-badge--band',
      '.folio-tooltip',
      '.folio-tooltip-trigger',
    ]) {
      expect(feedbackCss).toContain(selector)
    }
  })

  it('maps badge variants to Folio design system contrast pairs', () => {
    const gift = declarationsFor(feedbackCss, '.folio-badge--gift')
    expect(gift).toMatch(/background:\s*var\(--vermilion\)/)
    expect(gift).toMatch(/color:\s*var\(--on-vermilion\)/)

    const sub = declarationsFor(feedbackCss, '.folio-badge--sub')
    expect(sub).toMatch(/background:\s*var\(--violet\)/)
    expect(sub).toMatch(/color:\s*var\(--on-violet\)/)

    const band = declarationsFor(feedbackCss, '.folio-badge--band')
    expect(band).toMatch(/background:\s*var\(--band\)/)
    expect(band).toMatch(/color:\s*var\(--white\)/)

    for (const selector of [
      '.folio-badge--follow',
      '.folio-badge--share',
      '.folio-badge--join',
    ]) {
      const declarations = declarationsFor(feedbackCss, selector)
      expect(declarations).toMatch(/background:\s*var\(--paper\)/)
      expect(declarations).toMatch(/color:\s*var\(--ink\)/)
    }
  })

  it('styles the tooltip with sharp #tt specification', () => {
    const tooltip = declarationsFor(feedbackCss, '.folio-tooltip')
    expect(tooltip).toMatch(/background:\s*var\(--paper-raised\)/)
    expect(tooltip).toMatch(/border:\s*1px solid var\(--ink\)/)
    expect(tooltip).toMatch(/border-radius:\s*0(?:px)?\s*;/)
    expect(tooltip).toMatch(/padding:\s*var\(--s-2\) var\(--s-3\)/)
    expect(tooltip).toMatch(/max-width:\s*240px/)
  })

  it('uses sharp corners, no shadows, and tokens only', () => {
    expect(feedbackCss).not.toMatch(/box-shadow/i)
    for (const match of feedbackCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
    expect(feedbackCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
})
