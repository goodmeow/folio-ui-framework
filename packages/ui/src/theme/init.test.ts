import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FOLIO_THEME_IDS, type FolioThemeId } from './themes'
import { getThemeInitScript } from './init'

function stubDark(dark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: dark && query === '(prefers-color-scheme: dark)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  )
}

function runScript(script: string) {
  return new Function(script)()
}

describe('getThemeInitScript', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
    stubDark(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete document.documentElement.dataset.theme
  })

  it('includes theme ids, storage key, dark-mode query, and dataset target', () => {
    const script = getThemeInitScript()
    for (const id of FOLIO_THEME_IDS) {
      expect(script).toContain(id)
    }
    expect(script).toContain('folio-theme')
    expect(script).toContain('prefers-color-scheme: dark')
    expect(script).toContain('night-edition')
    expect(script).toContain('lavender-press')
    expect(script).toContain('dataset.theme')
  })

  it('uses night-edition when nothing is saved and dark mode is preferred', () => {
    stubDark(true)
    runScript(getThemeInitScript())
    expect(document.documentElement.dataset.theme).toBe('night-edition')
  })

  it('prefers a valid saved theme over dark mode and defaultTheme', () => {
    stubDark(true)
    localStorage.setItem('folio-theme', 'forest-ochre')
    runScript(getThemeInitScript({ defaultTheme: 'newsprint' }))
    expect(document.documentElement.dataset.theme).toBe('forest-ochre')
  })

  it('uses defaultTheme when nothing is saved and dark mode is not preferred', () => {
    runScript(getThemeInitScript({ defaultTheme: 'newsprint' }))
    expect(document.documentElement.dataset.theme).toBe('newsprint')
  })

  it('keeps night-edition for dark preference over defaultTheme when nothing is saved', () => {
    stubDark(true)
    runScript(getThemeInitScript({ defaultTheme: 'newsprint' }))
    expect(document.documentElement.dataset.theme).toBe('night-edition')
  })

  it('falls back to lavender-press for invalid defaultTheme and serializes safely', () => {
    const malicious = 'x"</script><script>alert(1)</script>' as FolioThemeId
    const script = getThemeInitScript({ defaultTheme: malicious })
    expect(script).not.toContain('</script>')
    expect(script).not.toContain('alert(1)')
    expect(() => runScript(script)).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('lavender-press')

    delete document.documentElement.dataset.theme
    stubDark(true)
    runScript(getThemeInitScript({ defaultTheme: 'bogus' as FolioThemeId }))
    expect(document.documentElement.dataset.theme).toBe('night-edition')
  })

  it('falls back for invalid saved themes', () => {
    localStorage.setItem('folio-theme', 'bogus')
    runScript(getThemeInitScript())
    expect(document.documentElement.dataset.theme).toBe('lavender-press')

    delete document.documentElement.dataset.theme
    stubDark(true)
    runScript(getThemeInitScript())
    expect(document.documentElement.dataset.theme).toBe('night-edition')
  })

  it('does not throw when localStorage.getItem throws and still sets a theme', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(() => runScript(getThemeInitScript())).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
  })

  it('escapes storage keys to prevent breaking out of the script', () => {
    const script = getThemeInitScript({
      storageKey: 'x"</script><script>alert(1)</script>',
    })
    expect(script).not.toContain('</script>')
    expect(script).toContain('\\u003c/script>')
    expect(() => runScript(script)).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
  })
})
