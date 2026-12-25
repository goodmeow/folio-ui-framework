import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const primitivesCss = componentsCss.slice(
  componentsCss.indexOf('.folio-btn'),
  componentsCss.indexOf('/* Shell */'),
)

describe('form primitives styles', () => {
  it('defines all form primitive classes', () => {
    expect(primitivesCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-btn',
      '.folio-btn--solid',
      '.folio-btn--outline',
      '.folio-btn--ghost',
      '.folio-btn--sm',
      '.folio-btn--md',
      '.folio-btn--lg',
      '.folio-btn--full',
      '.folio-btn--loading',
      '.folio-btn-spinner',
      '.folio-seg-group',
      '.folio-seg-btn',
      '.folio-field',
      '.folio-field--invalid',
      '.folio-text-input',
    ]) {
      expect(primitivesCss).toContain(selector)
    }
  })

  it('gives coarse pointer controls a 44px minimum target', () => {
    const coarse = primitivesCss.match(/@media\s*\(pointer:\s*coarse\)\s*\{([\s\S]*)\}/)
    expect(coarse).not.toBeNull()
    const block = coarse?.[1] ?? ''
    for (const selector of ['.folio-btn', '.folio-seg-btn', '.folio-text-input']) {
      expect(block).toMatch(
        new RegExp(`${selector.replace('.', '\\.')}\\s*\\{[^}]*min-height:\\s*44px`),
      )
    }
  })

  it('uses sharp corners and no box shadows', () => {
    expect(primitivesCss).not.toMatch(/box-shadow/i)
    for (const match of primitivesCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })

  it('stops the spinner animation under reduced motion', () => {
    const reduced = primitivesCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*)\}/,
    )
    expect(reduced).not.toBeNull()
    expect(reduced?.[1] ?? '').toMatch(/\.folio-btn-spinner\s*\{[^}]*animation:\s*none/)
  })

  it('uses tokens instead of hardcoded hex colors', () => {
    expect(primitivesCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
})
