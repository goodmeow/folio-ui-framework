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
const TEXT_PAIRS = [
  ['ink', 'paper'], ['ink-2', 'paper'], ['ink-3', 'paper'],
  ['ink-3', 'paper-raised'], ['white', 'band'], ['violet-ink', 'paper'],
  ['vermilion-ink', 'paper'], ['on-violet', 'violet'],
  ['on-vermilion', 'vermilion'], ['on-magenta', 'magenta'],
  ['vermilion-ink', 'paper-raised'], ['ink', 'paper-raised'],
  ['ink-2', 'paper-raised'], ['ink', 'violet-100'], ['ink', 'violet-200'],
  ['ink', 'violet-300'], ['ink', 'violet-400'], ['ink', 'neutral-data'],
  ['white', 'violet-500'], ['white', 'violet-600'],
]
const GRAPHIC_PAIRS = [['violet', 'paper'], ['vermilion', 'paper'], ['magenta', 'paper']]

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
    while ((prop = propRe.exec(match[2])) !== null) themes[id][prop[1]] = prop[2].trim()
  }
  return themes
}

const cssText = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf-8')
const parsed = parseThemeTokens(cssText)

describe('tokens.css', () => {
  it('defines all 7 themes and exact key anchors', () => {
    for (const id of THEME_IDS) expect(parsed[id], `missing ${id}`).toBeDefined()
    expect(parsed['lavender-press']['paper']).toBe('#E8E6EF')
    expect(parsed['lavender-press']['band']).toBe('#6C50F6')
    expect(parsed['night-edition']['paper']).toBe('#121318')
    expect(parsed['night-edition']['band']).toBe('#F2B84B')
    expect(parsed['riso-pastel']['paper']).toBe('#F7F2E8')
    expect(parsed['riso-pastel']['band']).toBe('#D6246E')
  })
  it('defines root typography, spacing, and motion tokens', () => {
    for (const token of ['--font-sans', '--font-mono', '--t-display', '--t-kpi', '--s-8', '--ease-out', '--d-3', '--gutter', '--outer-margin', '--container-max']) {
      expect(cssText).toContain(token)
    }
  })
  for (const themeId of THEME_IDS) {
    it(`passes WCAG thresholds for ${themeId}`, () => {
      const tokens = parsed[themeId]
      for (const [fg, bg] of TEXT_PAIRS) {
        expect(contrastRatio(tokens[fg], tokens[bg]), `${themeId} ${fg}/${bg}`).toBeGreaterThanOrEqual(4.5)
      }
      for (const [fg, bg] of GRAPHIC_PAIRS) {
        expect(contrastRatio(tokens[fg], tokens[bg]), `${themeId} ${fg}/${bg}`).toBeGreaterThanOrEqual(3.0)
      }
    })
  }
})
