import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const chartsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/charts.css'),
  'utf-8',
)

function allSelectors(css: string): Set<string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const selectors = new Set<string>()
  for (const match of withoutComments.matchAll(/([^{}]+)\{/g)) {
    for (const part of match[1].split(',')) {
      const selector = part.trim()
      if (selector && !selector.startsWith('@')) selectors.add(selector)
    }
  }
  return selectors
}

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('advanced chart styles', () => {
  it('defines scroll, scrollytelling, and scatter selectors', () => {
    const selectors = allSelectors(chartsCss)
    for (const selector of [
      '.folio-scroll-line',
      '.folio-scroll-line-path',
      '.folio-milestone-btn',
      '.folio-milestone-detail',
      '.folio-scrolly',
      '.folio-scrolly-step',
      '.folio-scrolly-chart',
      '.folio-scatter',
      '.folio-scatter-mark--circle',
      '.folio-scatter-mark--square',
      '.folio-scatter-mark--triangle',
      '.folio-scatter-mark--diamond',
      '.folio-scatter-mark--ring',
      '.folio-scatter-trend',
      '.folio-scatter-stats',
      '.folio-chart-empty',
    ]) {
      expect(selectors.has(selector), `missing selector: ${selector}`).toBe(
        true,
      )
    }
  })

  it('styles scroll line, milestone, and scatter marks with documented tokens', () => {
    expect(declarationsFor(chartsCss, '.folio-scroll-line-path')).toMatch(
      /stroke:\s*var\(--violet\)/,
    )
    const scrollPath = declarationsFor(chartsCss, '.folio-scroll-line-path')
    expect(scrollPath).toMatch(/stroke-dasharray:\s*1;/)
    expect(scrollPath).toMatch(/stroke-dashoffset:\s*0;/)
    const scrollKeyframes = chartsCss.match(
      /@keyframes\s+folio-scroll-line-draw\s*\{([\s\S]*?)\n\}/,
    )
    expect(scrollKeyframes).not.toBeNull()
    expect(scrollKeyframes?.[1] ?? '').toMatch(
      /from\s*\{\s*stroke-dashoffset:\s*1;\s*\}/,
    )
    expect(scrollKeyframes?.[1] ?? '').toMatch(
      /to\s*\{\s*stroke-dashoffset:\s*0;\s*\}/,
    )
    expect(declarationsFor(chartsCss, '.folio-milestone-btn')).toMatch(
      /border:\s*1px solid var\(--ink\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-milestone-detail')).toMatch(
      /var\(--/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-mark--circle')).toMatch(
      /var\(--violet\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-mark--square')).toMatch(
      /var\(--vermilion\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-mark--triangle')).toMatch(
      /var\(--magenta\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-mark--diamond')).toMatch(
      /var\(--ink\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-mark--ring')).toMatch(
      /var\(--paper\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-trend')).toMatch(
      /stroke:\s*var\(--/,
    )
    expect(declarationsFor(chartsCss, '.folio-scatter-stats')).toMatch(
      /font-family:\s*var\(--font-mono\)/,
    )
  })

  it('makes the scrollytelling chart sticky and mutes inactive series', () => {
    expect(declarationsFor(chartsCss, '.folio-scrolly-stage')).toMatch(
      /position:\s*sticky/,
    )
    expect(declarationsFor(chartsCss, '.folio-scrolly-stage')).toMatch(
      /top:\s*72px/,
    )
    const muted = declarationsFor(chartsCss, '.folio-scrolly-bar.is-muted')
    expect(muted).toMatch(/var\(--neutral-data\)/)
  })

  it('includes compact rules below 560px and 768px', () => {
    expect(chartsCss).toMatch(/@media\s*\(max-width:\s*559px\)/)
    expect(chartsCss).toMatch(/@media\s*\(max-width:\s*767px\)/)
  })

  it('gives scatter marks shape-level focus rings and a thicker ring focus', () => {
    const focusShape = declarationsFor(
      chartsCss,
      '.folio-scatter-mark:focus-visible circle',
    )
    expect(focusShape).toMatch(/stroke:\s*var\(--violet-ink\)/)
    expect(focusShape).toMatch(/stroke-width:\s*2/)
    expect(
      allSelectors(chartsCss).has(
        '.folio-scatter-mark:focus-visible rect',
      ),
    ).toBe(true)
    expect(
      allSelectors(chartsCss).has(
        '.folio-scatter-mark:focus-visible polygon',
      ),
    ).toBe(true)

    const ringFocus = declarationsFor(
      chartsCss,
      '.folio-scatter-mark--ring:focus-visible circle',
    )
    expect(ringFocus).toMatch(/stroke:\s*var\(--violet-ink\)/)
    expect(ringFocus).toMatch(/stroke-width:\s*4/)
  })

  it('uses token colors only with no shadows or non-zero radii', () => {
    expect(chartsCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    expect(chartsCss).not.toMatch(/box-shadow/i)
    expect(chartsCss).not.toMatch(/\brgba?\(/)
    expect(chartsCss).not.toMatch(/\bhsla?\(/)
    for (const match of chartsCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })

  it('disables advanced chart motion under reduced motion', () => {
    const reduced = chartsCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/g,
    )
    expect(reduced).not.toBeNull()
    const joined = (reduced ?? []).join('\n')
    expect(joined).toMatch(/\.folio-scroll-line-path/)
    expect(joined).toMatch(/\.folio-milestone-btn/)
  })
})
