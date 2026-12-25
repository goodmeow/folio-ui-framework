import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, resolveInitialTheme } from './theme'

function stubMatchMedia(matches: (query: string) => boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: matches(query),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  )
}

describe('theme runtime', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
    document.documentElement.classList.remove('theme-fading')
    document.querySelector('meta[name="theme-color"]')?.remove()
    stubMatchMedia(() => false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete (document as unknown as { startViewTransition?: unknown })
      .startViewTransition
    document.documentElement.classList.remove('theme-fading')
  })

  it('resolves valid saved theme over dark preference', () => {
    expect(resolveInitialTheme('forest-ochre', true)).toBe('forest-ochre')
  })

  it('falls back to night-edition for dark preference and invalid saved values', () => {
    expect(resolveInitialTheme('nope', true)).toBe('night-edition')
    expect(resolveInitialTheme(null, true)).toBe('night-edition')
  })

  it('falls back to lavender-press by default', () => {
    expect(resolveInitialTheme('nope', false)).toBe('lavender-press')
    expect(resolveInitialTheme(undefined, false)).toBe('lavender-press')
  })

  it('applies and persists a valid theme, updates meta, and dispatches event', () => {
    const listener = vi.fn()
    document.addEventListener('folio:themechange', listener)
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: () => ' #6C50F6 ',
    } as unknown as CSSStyleDeclaration)
    expect(applyTheme('newsprint')).toBe('newsprint')
    expect(document.documentElement.dataset.theme).toBe('newsprint')
    expect(localStorage.getItem('folio-theme')).toBe('newsprint')
    expect(
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute('content'),
    ).toBe('#6C50F6')
    expect(listener).toHaveBeenCalledTimes(1)
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({
      theme: 'newsprint',
    })
    document.removeEventListener('folio:themechange', listener)
  })

  it('falls back to lavender-press for invalid theme ids', () => {
    expect(applyTheme('bogus')).toBe('lavender-press')
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
  })

  it('ignores storage failures and respects persist: false / custom storageKey', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(applyTheme('gazette-mono')).toBe('gazette-mono')
    vi.restoreAllMocks()
    applyTheme('swiss-poster', { persist: false })
    expect(localStorage.getItem('folio-theme')).toBeNull()
    applyTheme('forest-ochre', { storageKey: 'custom-theme' })
    expect(localStorage.getItem('custom-theme')).toBe('forest-ochre')
  })

  it('commits immediately under reduced motion and never leaves theme-fading', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('prefers-reduced-motion'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    applyTheme('night-edition', { animate: true })
    expect(document.documentElement.dataset.theme).toBe('night-edition')
    expect(document.documentElement.classList.contains('theme-fading')).toBe(
      false,
    )
  })

  it('uses View Transitions when available for animated switches', () => {
    const startViewTransition = vi.fn((cb: () => void) => cb())
    ;(
      document as unknown as {
        startViewTransition?: typeof startViewTransition
      }
    ).startViewTransition = startViewTransition
    applyTheme('riso-pastel', { animate: true })
    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(document.documentElement.dataset.theme).toBe('riso-pastel')
  })

  it('adds and removes theme-fading after 400ms when animating without View Transitions', () => {
    vi.useFakeTimers()
    applyTheme('newsprint', { animate: true })
    expect(document.documentElement.classList.contains('theme-fading')).toBe(
      true,
    )
    vi.advanceTimersByTime(400)
    expect(document.documentElement.classList.contains('theme-fading')).toBe(
      false,
    )
    vi.useRealTimers()
  })
})
