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

describe('matrix and part-to-whole chart styles', () => {
  it('defines heatmap, waffle, and likert selectors', () => {
    const selectors = allSelectors(chartsCss)
    for (const selector of [
      '.folio-heatmap',
      '.folio-heat-cell',
      '.folio-heat-bin-0',
      '.folio-heat-bin-1',
      '.folio-heat-bin-2',
      '.folio-heat-bin-3',
      '.folio-heat-bin-4',
      '.folio-heat-bin-5',
      '.folio-heat-bin-dark',
      '.folio-heat-muted',
      '.folio-waffle',
      '.folio-waffle-cell',
      '.folio-waffle-cell--filled',
      '.folio-waffle-cell--hatched',
      '.folio-waffle-cell--empty',
      '.folio-likert-chart',
      '.folio-likert-row',
      '.folio-likert-label',
      '.folio-likert-track',
      '.folio-likert-seg',
      '.folio-likert-seg--sd',
      '.folio-likert-seg--d',
      '.folio-likert-seg--n',
      '.folio-likert-seg--a',
      '.folio-likert-seg--sa',
    ]) {
      expect(selectors.has(selector), `missing selector: ${selector}`).toBe(
        true,
      )
    }
  })

  it('maps the heatmap ramp to violet-100..600 and dark bin to white ink', () => {
    for (let step = 0; step <= 5; step += 1) {
      expect(
        declarationsFor(chartsCss, `.folio-heat-bin-${step}`),
      ).toMatch(new RegExp(`var\\(--violet-${(step + 1) * 100}\\)`))
    }
    expect(declarationsFor(chartsCss, '.folio-heat-bin-dark')).toMatch(
      /var\(--white\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-heat-muted')).toMatch(
      /var\(--neutral-data\)/,
    )
  })

  it('uses the documented tokens for waffle cells and likert segments', () => {
    expect(declarationsFor(chartsCss, '.folio-waffle-cell--filled')).toMatch(
      /var\(--violet\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-waffle-cell--empty')).toMatch(
      /var\(--paper\)/,
    )
    expect(
      declarationsFor(chartsCss, '.folio-waffle-cell--hatched'),
    ).toMatch(/var\(--violet\)/)

    expect(declarationsFor(chartsCss, '.folio-likert-seg--sd')).toMatch(
      /var\(--vermilion\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-likert-seg--d')).toMatch(
      /var\(--vermilion-tint\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-likert-seg--n')).toMatch(
      /var\(--neutral-data\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-likert-seg--a')).toMatch(
      /var\(--violet-tint\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-likert-seg--sa')).toMatch(
      /var\(--violet\)/,
    )
  })

  it('positions likert segments absolutely within a relative track', () => {
    expect(declarationsFor(chartsCss, '.folio-likert-track')).toMatch(
      /position:\s*relative/,
    )
    expect(declarationsFor(chartsCss, '.folio-likert-seg')).toMatch(
      /position:\s*absolute/,
    )
  })

  it('makes the first heatmap column sticky on mobile', () => {
    const mobile = chartsCss.match(
      /@media\s*\(max-width:\s*767px\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(mobile).not.toBeNull()
    const block = mobile?.[1] ?? ''
    const stickyRule = block.match(
      /([^{}]*\.folio-heatmap[^{}]*)\{([^{}]*)\}/,
    )
    expect(stickyRule).not.toBeNull()
    expect(stickyRule?.[2] ?? '').toMatch(/position:\s*sticky/)
    expect(stickyRule?.[2] ?? '').toMatch(/left:\s*0/)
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
})
