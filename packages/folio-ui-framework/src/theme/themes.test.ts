import { describe, expect, it } from 'vitest'
import {
  FOLIO_THEMES,
  FOLIO_THEME_STORAGE_KEY,
  isFolioThemeId,
} from './themes'

describe('theme registry', () => {
  it('lists the seven themes in Folio design system order', () => {
    expect(FOLIO_THEMES.map((theme) => theme.id)).toEqual([
      'lavender-press',
      'newsprint',
      'night-edition',
      'gazette-mono',
      'swiss-poster',
      'forest-ochre',
      'riso-pastel',
    ])
  })

  it('provides valid metadata and swatches for every theme', () => {
    for (const theme of FOLIO_THEMES) {
      expect(theme.label.trim().length).toBeGreaterThan(0)
      expect(theme.note.trim().length).toBeGreaterThan(0)
      expect(typeof theme.dark).toBe('boolean')
      expect(theme.dark).toBe(theme.id === 'night-edition')
      expect(theme.swatches).toHaveLength(5)
      for (const swatch of theme.swatches) {
        expect(swatch).toMatch(/^#[0-9A-Fa-f]{6}$/)
      }
    }
  })

  it('matches Folio design system metadata for lavender-press and riso-pastel', () => {
    const lavender = FOLIO_THEMES.find((theme) => theme.id === 'lavender-press')
    expect(lavender).toMatchObject({
      label: 'Lavender Press',
      note: 'Violet masthead, lilac stock, vermilion signal',
      dark: false,
      swatches: ['#E8E6EF', '#6C50F6', '#7C63FF', '#E2492C', '#C04BD9'],
    })
    const riso = FOLIO_THEMES.find((theme) => theme.id === 'riso-pastel')
    expect(riso).toMatchObject({ label: 'Riso Pastel', dark: false })
  })

  it('exposes storage key and allowlist guard', () => {
    expect(FOLIO_THEME_STORAGE_KEY).toBe('folio-theme')
    expect(isFolioThemeId('newsprint')).toBe(true)
    expect(isFolioThemeId('solarized')).toBe(false)
    expect(isFolioThemeId(null)).toBe(false)
  })
})
