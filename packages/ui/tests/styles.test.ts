import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const baseCss = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf-8')

describe('components.css', () => {
  it('defines the layout primitive classes', () => {
    for (const selector of [
      '.folio-spread',
      '.folio-spread--spined',
      '.folio-page--left',
      '.folio-page--right',
      '.folio-page--headline-first',
      '.folio-body-cols',
      '.folio-rule--strong',
      '.folio-rule--light',
    ]) {
      expect(componentsCss).toContain(selector)
    }
  })

  it('uses sharp editorial corners and no box shadows', () => {
    expect(componentsCss).not.toMatch(/box-shadow/i)
    // The active pager circle is the single allowed round element (50%).
    const radiusCss = componentsCss.replace(
      /\.folio-pager-circle\s*\{[^}]*\}/g,
      '',
    )
    for (const match of radiusCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })

  it('lets clicks pass through the center spine', () => {
    expect(componentsCss).toMatch(
      /\.folio-spread--spined \.folio-spread-grid::before\s*\{[^}]*pointer-events:\s*none/,
    )
  })

  it('uses design tokens', () => {
    expect(componentsCss).toContain('var(--gutter)')
    expect(componentsCss).toContain('var(--outer-margin)')
    expect(componentsCss).toContain('var(--container-max)')
    expect(componentsCss).toContain('var(--rule)')
    expect(componentsCss).toContain('var(--ink)')
  })
})

describe('base.css', () => {
  it('defines opt-in global typography and colors', () => {
    expect(baseCss).toContain(':focus-visible')
    expect(baseCss).toContain('prefers-reduced-motion')
    expect(baseCss).toContain('var(--paper)')
    expect(baseCss).toContain('var(--ink)')
    expect(baseCss).toContain('var(--font-sans)')
  })

  it('clamps transition-duration to 120ms inside the reduced-motion rule', () => {
    const reduced = baseCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(reduced).not.toBeNull()
    const block = reduced?.[1] ?? ''
    expect(block).toMatch(/transition-duration:\s*120ms/i)
    expect(block).toMatch(/animation-duration:\s*120ms/i)
  })

  it('contains no hex colors', () => {
    expect(baseCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
})
