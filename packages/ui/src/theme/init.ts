import {
  DARK_FOLIO_THEME,
  DEFAULT_FOLIO_THEME,
  FOLIO_THEME_IDS,
  FOLIO_THEME_STORAGE_KEY,
  isFolioThemeId,
  type FolioThemeId,
} from './themes'

export interface ThemeInitScriptOptions {
  storageKey?: string
  defaultTheme?: FolioThemeId
}

function serialize(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function getThemeInitScript({
  storageKey = FOLIO_THEME_STORAGE_KEY,
  defaultTheme,
}: ThemeInitScriptOptions = {}): string {
  const ids = serialize(FOLIO_THEME_IDS)
  const key = serialize(storageKey)
  const dark = serialize(DARK_FOLIO_THEME)
  const light = serialize(
    isFolioThemeId(defaultTheme) ? defaultTheme : DEFAULT_FOLIO_THEME,
  )

  return `(function(){var d=${ids};var k=${key};var s=null;try{s=localStorage.getItem(k)}catch(e){}var t=d.indexOf(s)!==-1?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?${dark}:${light});document.documentElement.dataset.theme=t})();`
}
