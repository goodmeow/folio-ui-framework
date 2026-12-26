import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const shellMarker = '/* Shell */'
const shellCss = componentsCss
  .slice(componentsCss.indexOf(shellMarker))
  .replace(/\/\*[\s\S]*?\*\//g, '')

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('shell styles', () => {
  it('defines all shell classes', () => {
    expect(shellCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-band',
      '.folio-band-folio',
      '.folio-band-title',
      '.folio-band-logotype',
      '.folio-band-progress',
      '.folio-band-btn',
      '.folio-band-pager',
      '.folio-pager-btn',
      '.folio-pager-active',
      '.folio-band-pager-toggle',
      '.folio-band-pager-dropdown',
      '.folio-pager-circle',
      '.folio-grid-overlay',
      '.folio-grid-overlay-col',
      '.folio-kpi-strip',
      '.folio-kpi-cell',
      '.folio-kpi-value',
      '.folio-kpi-label',
      '.folio-kpi-delta',
      '.folio-kpi-note',
      '.folio-sr-only',
    ]) {
      expect(shellCss).toContain(selector)
    }
  })

  it('pins the masthead band and progress bar to Folio design system values', () => {
    const band = declarationsFor(shellCss, '.folio-band')
    expect(band).toMatch(/position:\s*fixed/)
    expect(band).toMatch(/height:\s*40px/)
    expect(band).toMatch(/background:\s*var\(--band\)/)
    expect(band).toMatch(/color:\s*var\(--white\)/)

    const progress = declarationsFor(shellCss, '.folio-band-progress')
    expect(progress).toMatch(/height:\s*2px/)
    expect(progress).toMatch(/background:\s*var\(--band-progress\)/)
    expect(progress).toMatch(/transform-origin:\s*left/)
  })

  it('hides the logotype below 1280px and shows flex at 1280px', () => {
    expect(declarationsFor(shellCss, '.folio-band-logotype')).toMatch(
      /display:\s*none/,
    )
    expect(shellCss).toMatch(
      /@media\s*\(min-width:\s*1280px\)\s*\{[^}]*\.folio-band-logotype\s*\{[^}]*display:\s*flex/,
    )
  })

  it('swaps the desktop pager for the mobile toggle below 768px', () => {
    const toggle = declarationsFor(shellCss, '.folio-band-pager-toggle')
    expect(toggle).toMatch(/display:\s*none/)

    const mobile = shellCss.match(
      /@media\s*\(max-width:\s*767px\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(mobile).not.toBeNull()
    const mobileBlock = mobile?.[1] ?? ''
    expect(mobileBlock).toMatch(/\.folio-band-pager\s*\{[^}]*display:\s*none/)
    expect(mobileBlock).toMatch(
      /\.folio-band-pager-toggle\s*\{[^}]*display:\s*inline-flex/,
    )
  })

  it('styles the pager circle, dropdown grid, KPI strip, and overlay with tokens', () => {
    const circle = declarationsFor(shellCss, '.folio-pager-circle')
    expect(circle).toMatch(/width:\s*20px/)
    expect(circle).toMatch(/height:\s*20px/)
    expect(circle).toMatch(/border-radius:\s*50%/)
    expect(circle).toMatch(/background:\s*var\(--white\)/)

    const dropdown = declarationsFor(shellCss, '.folio-band-pager-dropdown')
    expect(dropdown).toMatch(/display:\s*grid/)
    expect(dropdown).toMatch(/grid-template-columns:\s*repeat\(2/)

    const strip = declarationsFor(shellCss, '.folio-kpi-strip')
    expect(strip).toMatch(
      /grid-template-columns:\s*repeat\(var\(--folio-kpi-columns,\s*4\),\s*minmax\(0,\s*1fr\)\)/,
    )
    expect(strip).toMatch(/border-top:\s*1px solid var\(--ink\)/)
    expect(strip).toMatch(/border-bottom:\s*1px solid var\(--rule\)/)
    for (const columns of ['1', '2', '3']) {
      const rule = shellCss.match(
        new RegExp(
          `\\.folio-kpi-strip\\[data-columns=['"]${columns}['"]\\]\\s*\\{([^}]*)\\}`,
        ),
      )
      expect(rule?.[1]).toMatch(
        new RegExp(`--folio-kpi-columns:\\s*${columns}`),
      )
    }
    expect(declarationsFor(shellCss, '.folio-kpi-cell + .folio-kpi-cell')).toMatch(
      /border-left:\s*1px solid var\(--rule\)/,
    )
    expect(declarationsFor(shellCss, '.folio-kpi-delta')).toMatch(
      /color:\s*var\(--violet-ink\)/,
    )

    const baseIndex = shellCss.indexOf('.folio-kpi-strip {')
    expect(baseIndex).toBeGreaterThan(-1)
    const mobile = shellCss
      .slice(baseIndex)
      .match(/@media\s*\(max-width:\s*767px\)\s*\{([\s\S]*?)\n\}/)
    const mobileBlock = mobile?.[1] ?? ''
    expect(mobileBlock).toMatch(
      /\.folio-kpi-strip\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
    )
    expect(mobileBlock).toMatch(
      /\.folio-kpi-cell\s*\+\s*\.folio-kpi-cell\s*\{[^}]*border-left:\s*0/,
    )
    expect(mobileBlock).toMatch(
      /\.folio-kpi-cell:nth-child\(n \+ 3\)\s*\{[^}]*border-top:\s*1px solid var\(--rule\)/,
    )
    expect(mobileBlock).toMatch(
      /\.folio-kpi-cell:last-child:nth-child\(odd\)\s*\{[^}]*grid-column:\s*1 \/ -1/,
    )

    const overlay = declarationsFor(shellCss, '.folio-grid-overlay')
    expect(overlay).toMatch(/position:\s*fixed/)
    expect(overlay).toMatch(/grid-template-columns:\s*repeat\(12,\s*minmax\(0,\s*1fr\)\)/)
    expect(overlay).toMatch(/max-width:\s*var\(--container-max\)/)
    expect(shellCss).toContain('var(--grid-line)')

    const srOnly = declarationsFor(shellCss, '.folio-sr-only')
    expect(srOnly).toMatch(/position:\s*absolute/)
    expect(srOnly).toMatch(/width:\s*1px/)
    expect(srOnly).toMatch(/height:\s*1px/)
    expect(srOnly).toMatch(/overflow:\s*hidden/)
  })

  it('uses no shadows, tokens instead of hex, and only the pager circle radius', () => {
    expect(shellCss).not.toMatch(/box-shadow/i)
    expect(shellCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)

    let radiusCount = 0
    for (const match of shellCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = match[1].split(',').map((part) => part.trim())
      for (const radius of match[2].matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
        radiusCount += 1
        if (selectors.includes('.folio-pager-circle')) {
          expect(radius[1].trim()).toBe('50%')
        } else {
          expect(radius[1].trim()).toMatch(/^(0|0px)$/)
        }
      }
    }
    expect(radiusCount).toBeGreaterThan(0)
  })
})
