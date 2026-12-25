import { describe, expect, it } from 'vitest'
import * as folio from '../src/index'

const expectedExports = [
  'FOLIO_THEMES',
  'FOLIO_THEME_IDS',
  'FOLIO_THEME_STORAGE_KEY',
  'resolveInitialTheme',
  'applyTheme',
  'getThemeInitScript',
  'ThemeProvider',
  'useTheme',
  'Spread',
  'Page',
  'BodyColumns',
  'Rule',
  'useReveal',
  'useCountUp',
  'useScrollProgress',
  'cx',
  'contrastRatio',
  'Button',
  'Segmented',
  'TextInput',
  'Badge',
  'Tooltip',
  'Dialog',
  'Drawer',
  'ThemePanel',
  'MastheadBand',
  'KpiStrip',
  'GridOverlay',
  'useEditorialShortcuts',
  'useModalDialog',
  'announce',
  'DataTable',
  'DataIndexTable',
  'toCsv',
  'escapeCsvCell',
  'downloadCsv',
]

describe('public exports', () => {
  it('exposes all documented named exports', () => {
    const record = folio as Record<string, unknown>
    for (const name of expectedExports) {
      expect(record[name], `missing export: ${name}`).toBeDefined()
    }
  })

  it('exports seven themes', () => {
    expect(folio.FOLIO_THEMES).toHaveLength(7)
  })
})
