import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const overlayCss = ((css) => {
  const start = css.indexOf('.folio-dialog')
  if (start === -1) throw new Error('Missing start marker: .folio-dialog')
  const end = css.indexOf('/* Shell */', start)
  if (end === -1) throw new Error('Missing end marker: /* Shell */')
  return css.slice(start, end)
})(componentsCss).replace(/\/\*[\s\S]*?\*\//g, '')

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('overlay styles', () => {
  it('defines dialog, drawer, and theme panel classes', () => {
    expect(overlayCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-dialog',
      '.folio-dialog::backdrop',
      '.folio-dialog-header',
      '.folio-dialog-title',
      '.folio-dialog-body',
      '.folio-dialog-footer',
      '.folio-drawer',
      '.folio-drawer::backdrop',
      '.folio-drawer-header',
      '.folio-drawer-title',
      '.folio-drawer-body',
      '.folio-drawer-footer',
      '.folio-theme-panel',
      '.folio-theme-option',
      '.folio-theme-swatch',
    ]) {
      expect(overlayCss).toContain(selector)
    }
  })

  it('resets native dialogs and styles backdrops with tokens', () => {
    const dialog = declarationsFor(overlayCss, '.folio-dialog')
    expect(dialog).toMatch(/border:\s*1px solid var\(--ink\)/)
    expect(dialog).toMatch(/padding:\s*0/)
    expect(dialog).toMatch(/margin:\s*auto/)
    for (const selector of [
      '.folio-dialog::backdrop',
      '.folio-drawer::backdrop',
    ]) {
      expect(declarationsFor(overlayCss, selector)).toMatch(
        /background:\s*var\(--scrim\)/,
      )
    }
  })

  it('styles the drawer as a 400px right-anchored full-height panel', () => {
    const drawer = declarationsFor(overlayCss, '.folio-drawer')
    expect(drawer).toMatch(/width:\s*400px/)
    expect(drawer).toMatch(/height:\s*100dvh/)
    expect(drawer).toMatch(/border-left:\s*1px solid var\(--ink\)/)
    expect(drawer).toMatch(/background:\s*var\(--paper-raised\)/)
  })

  it('makes headers and footers sticky with ink hairlines', () => {
    for (const selector of ['.folio-dialog-header', '.folio-drawer-header']) {
      const header = declarationsFor(overlayCss, selector)
      expect(header).toMatch(/position:\s*sticky/)
      expect(header).toMatch(/border-bottom:\s*1px solid var\(--ink\)/)
    }
    for (const selector of ['.folio-dialog-footer', '.folio-drawer-footer']) {
      const footer = declarationsFor(overlayCss, selector)
      expect(footer).toMatch(/position:\s*sticky/)
      expect(footer).toMatch(/border-top:\s*1px solid var\(--ink\)/)
    }
  })

  it('sizes the theme swatch preview at 88 by 60 with swatch tokens', () => {
    const swatch = declarationsFor(overlayCss, '.folio-theme-swatch')
    expect(swatch).toMatch(/width:\s*88px/)
    expect(swatch).toMatch(/height:\s*60px/)
    expect(swatch).toMatch(/background:\s*var\(--swatch-paper\)/)
    expect(declarationsFor(overlayCss, '.folio-theme-swatch-band')).toMatch(
      /background:\s*var\(--swatch-band\)/,
    )
    expect(declarationsFor(overlayCss, '.folio-theme-swatch-bar--a')).toMatch(
      /background:\s*var\(--swatch-a\)/,
    )
    expect(declarationsFor(overlayCss, '.folio-theme-swatch-bar--b')).toMatch(
      /background:\s*var\(--swatch-b\)/,
    )
    expect(declarationsFor(overlayCss, '.folio-theme-swatch-bar--c')).toMatch(
      /background:\s*var\(--swatch-c\)/,
    )
  })

  it('uses sharp corners, no shadows, and tokens only', () => {
    expect(overlayCss).not.toMatch(/box-shadow/i)
    for (const match of overlayCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
    expect(overlayCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
})
