export const FOLIO_THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
] as const

export type FolioThemeId = (typeof FOLIO_THEME_IDS)[number]

export interface FolioTheme {
  id: FolioThemeId
  label: string
  note: string
  dark: boolean
  swatches: readonly string[]
}

export const FOLIO_THEME_STORAGE_KEY = 'folio-theme'
export const DEFAULT_FOLIO_THEME: FolioThemeId = 'lavender-press'
export const DARK_FOLIO_THEME: FolioThemeId = 'night-edition'

export const FOLIO_THEMES: readonly FolioTheme[] = [
  {
    id: 'lavender-press',
    label: 'Lavender Press',
    note: 'Violet masthead, lilac stock, vermilion signal',
    dark: false,
    swatches: ['#E8E6EF', '#6C50F6', '#7C63FF', '#E2492C', '#C04BD9'],
  },
  {
    id: 'newsprint',
    label: 'Newsprint',
    note: 'Warm uncoated stock, black masthead, cobalt & brick inks',
    dark: false,
    swatches: ['#F0EADB', '#1A1714', '#2C4F8C', '#B23A1E', '#8C6A1C'],
  },
  {
    id: 'night-edition',
    label: 'Night Edition',
    note: 'Charcoal pages, amber masthead for after-hours reading',
    dark: true,
    swatches: ['#121318', '#F2B84B', '#8FA2FF', '#FF7A59', '#E58AF0'],
  },
  {
    id: 'gazette-mono',
    label: 'Gazette Mono',
    note: 'High-contrast black on white editorial monochrome',
    dark: false,
    swatches: ['#FFFFFF', '#0A0A0A', '#4A4A4A', '#8C8C8C', '#6B6B6B'],
  },
  {
    id: 'swiss-poster',
    label: 'Swiss Poster',
    note: 'International Style red & black with cobalt counterpoint',
    dark: false,
    swatches: ['#F3F1EC', '#D7141A', '#D7141A', '#1E4FD6', '#808080'],
  },
  {
    id: 'forest-ochre',
    label: 'Forest & Ochre',
    note: 'Field-guide greens, ochre & rust on oat paper',
    dark: false,
    swatches: ['#EAE6D6', '#24432E', '#3B7A4B', '#8F5B06', '#A5432A'],
  },
  {
    id: 'riso-pastel',
    label: 'Riso Pastel',
    note: 'Two-drum risograph: fluoro pink & medium blue on cream',
    dark: false,
    swatches: ['#F7F2E8', '#D6246E', '#0074BE', '#D6246E', '#007F78'],
  },
]

const VALID_THEME_IDS = new Set<FolioThemeId>(FOLIO_THEME_IDS)

export function isFolioThemeId(value: unknown): value is FolioThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value as FolioThemeId)
}
