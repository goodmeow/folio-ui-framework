import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../src/utils/contrast'

const THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
]

const CHART_TEXT_OVER_FILL_PAIRS = [
  ['on-violet', 'violet'],
  ['on-vermilion', 'vermilion'],
  ['on-magenta', 'magenta'],
  ['white', 'violet-500'],
  ['white', 'violet-600'],
  ['ink', 'violet-100'],
  ['ink', 'violet-200'],
  ['ink', 'violet-300'],
  ['ink', 'violet-400'],
  ['ink', 'neutral-data'],
]

function parseThemeTokens(cssText: string) {
  const themes: Record<string, Record<string, string>> = {}
  const blockRe = /([^{}]+)\{([^{}]+)\}/g
  let match
  while ((match = blockRe.exec(cssText)) !== null) {
    const themeMatch = match[1].match(/\[data-theme="([^"]+)"\]/)
    if (!themeMatch) continue
    const id = themeMatch[1]
    themes[id] = themes[id] ?? {}
    const propRe = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi
    let prop
    while ((prop = propRe.exec(match[2])) !== null) {
      themes[id][prop[1]] = prop[2].trim()
    }
  }
  return themes
}

const tokensCss = readFileSync(
  resolve(process.cwd(), 'src/styles/tokens.css'),
  'utf-8',
)
const chartsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/charts.css'),
  'utf-8',
)
const parsed = parseThemeTokens(tokensCss)

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

function rotClipRules(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules: string[] = []
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (
      match[1].includes('.folio-rot-clip') &&
      match[1].includes('.folio-rot-numeral')
    ) {
      rules.push(`${match[1]}{${match[2]}}`)
    }
  }
  return rules
}

describe('chart text-over-fill contrast across all 7 themes', () => {
  for (const themeId of THEME_IDS) {
    it(`meets WCAG AA 4.5:1 for chart fills in ${themeId}`, () => {
      const tokens = parsed[themeId]
      expect(tokens, `missing theme ${themeId}`).toBeDefined()
      for (const [fg, bg] of CHART_TEXT_OVER_FILL_PAIRS) {
        expect(
          contrastRatio(tokens[fg], tokens[bg]),
          `${themeId} ${fg}/${bg}`,
        ).toBeGreaterThanOrEqual(4.5)
      }
    })
  }
})

describe('rotated bar clip numeral contrast CSS', () => {
  it('uses series on-* tokens for clipped numerals and never ink', () => {
    const rules = rotClipRules(chartsCss)
    expect(rules.length).toBeGreaterThanOrEqual(3)
    expect(chartsCss).not.toMatch(
      /\.folio-rot-clip[^{}]*\.folio-rot-numeral[^{}]*\{[^{}]*var\(--ink\)/,
    )
    expect(
      declarationsFor(
        chartsCss,
        '.folio-rot-bar--a .folio-rot-clip .folio-rot-numeral',
      ),
    ).toMatch(/var\(--on-violet\)/)
    expect(
      declarationsFor(
        chartsCss,
        '.folio-rot-bar--b .folio-rot-clip .folio-rot-numeral',
      ),
    ).toMatch(/var\(--on-vermilion\)/)
    expect(
      declarationsFor(
        chartsCss,
        '.folio-rot-bar--c .folio-rot-clip .folio-rot-numeral',
      ),
    ).toMatch(/var\(--on-magenta\)/)
  })
})
