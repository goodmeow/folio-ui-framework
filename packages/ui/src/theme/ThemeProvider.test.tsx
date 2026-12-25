import { Component, type ReactNode } from 'react'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from './ThemeProvider'
import { applyTheme } from './theme'
import { useTheme } from './useTheme'
import type { FolioThemeId } from './themes'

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

function Probe() {
  const { theme, themes, setTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="count">{themes.length}</span>
      <button onClick={() => setTheme('forest-ochre')}>switch</button>
    </div>
  )
}

describe('ThemeProvider and useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
    document.documentElement.classList.remove('theme-fading')
    document.querySelector('meta[name="theme-color"]')?.remove()
    stubMatchMedia(() => false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete (document as unknown as { startViewTransition?: unknown })
      .startViewTransition
    document.documentElement.classList.remove('theme-fading')
  })

  it('renders default lavender-press with 7 themes and applies data-theme on mount', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('lavender-press')
    expect(screen.getByTestId('count')).toHaveTextContent('7')
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('uses a valid saved theme over defaultTheme and applies it on mount without rewriting storage', () => {
    localStorage.setItem('folio-theme', 'forest-ochre')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    render(
      <ThemeProvider defaultTheme="newsprint">
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('forest-ochre')
    expect(document.documentElement.dataset.theme).toBe('forest-ochre')
    expect(localStorage.getItem('folio-theme')).toBe('forest-ochre')
    expect(setItem).not.toHaveBeenCalled()
  })

  it('reads a valid saved theme from a custom storageKey over defaultTheme', () => {
    localStorage.setItem('folio-theme', 'newsprint')
    localStorage.setItem('app-theme', 'gazette-mono')
    render(
      <ThemeProvider defaultTheme="newsprint" storageKey="app-theme">
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('gazette-mono')
    expect(document.documentElement.dataset.theme).toBe('gazette-mono')
  })

  it('uses defaultTheme with empty storage and falls back safely for invalid defaultTheme', () => {
    const { unmount } = render(
      <ThemeProvider defaultTheme="newsprint">
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('newsprint')
    expect(document.documentElement.dataset.theme).toBe('newsprint')
    expect(localStorage.getItem('folio-theme')).toBeNull()
    unmount()

    localStorage.clear()
    render(
      <ThemeProvider defaultTheme={'bogus' as FolioThemeId}>
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('lavender-press')
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('initializes night-edition when prefers-color-scheme is dark and storage is empty', () => {
    stubMatchMedia((query) => query === '(prefers-color-scheme: dark)')
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('night-edition')
    expect(document.documentElement.dataset.theme).toBe('night-edition')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('switches theme on click, persists, and dispatches the change event', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )
    const listener = vi.fn()
    document.addEventListener('folio:themechange', listener)

    fireEvent.click(screen.getByRole('button', { name: 'switch' }))

    expect(screen.getByTestId('theme')).toHaveTextContent('forest-ochre')
    expect(document.documentElement.dataset.theme).toBe('forest-ochre')
    expect(localStorage.getItem('folio-theme')).toBe('forest-ochre')
    expect(listener).toHaveBeenCalledTimes(1)
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({
      theme: 'forest-ochre',
    })
    document.removeEventListener('folio:themechange', listener)
  })

  it('ignores invalid setTheme ids without persisting them', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => <ThemeProvider>{children}</ThemeProvider>,
    })
    localStorage.removeItem('folio-theme')

    act(() => result.current.setTheme('bogus' as FolioThemeId))

    expect(result.current.theme).toBe('lavender-press')
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('does not write storage when persist is false', () => {
    render(
      <ThemeProvider persist={false}>
        <Probe />
      </ThemeProvider>,
    )
    expect(localStorage.getItem('folio-theme')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'switch' }))
    expect(screen.getByTestId('theme')).toHaveTextContent('forest-ochre')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('writes explicit changes to a custom storageKey without writing on mount', () => {
    render(
      <ThemeProvider storageKey="app-theme">
        <Probe />
      </ThemeProvider>,
    )
    expect(localStorage.getItem('app-theme')).toBeNull()
    expect(localStorage.getItem('folio-theme')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'switch' }))
    expect(localStorage.getItem('app-theme')).toBe('forest-ochre')
    expect(localStorage.getItem('folio-theme')).toBeNull()
  })

  it('syncs state when applyTheme is called externally', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('theme')).toHaveTextContent('lavender-press')

    act(() => {
      applyTheme('forest-ochre')
    })

    expect(screen.getByTestId('theme')).toHaveTextContent('forest-ochre')
    expect(document.documentElement.dataset.theme).toBe('forest-ochre')
    expect(localStorage.getItem('folio-theme')).toBe('forest-ochre')
  })

  it('ignores invalid external themechange events', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )

    act(() => {
      document.dispatchEvent(
        new CustomEvent('folio:themechange', {
          detail: { theme: 'bogus' },
        }),
      )
      document.dispatchEvent(
        new CustomEvent('folio:themechange', { detail: null }),
      )
    })

    expect(screen.getByTestId('theme')).toHaveTextContent('lavender-press')
    expect(document.documentElement.dataset.theme).toBe('lavender-press')
  })

  it('removes the themechange listener on unmount', () => {
    const removeListener = vi.spyOn(document, 'removeEventListener')
    const { unmount } = render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )

    unmount()

    expect(removeListener).toHaveBeenCalledWith(
      'folio:themechange',
      expect.any(Function),
    )
  })

  it('throws when useTheme is used outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    class ErrorBoundary extends Component<
      { children: ReactNode },
      { message: string | null }
    > {
      state = { message: null as string | null }
      static getDerivedStateFromError(error: Error) {
        return { message: error.message }
      }
      render() {
        return this.state.message ? (
          <span data-testid="error">{this.state.message}</span>
        ) : (
          this.props.children
        )
      }
    }
    const preventError = (event: ErrorEvent) => event.preventDefault()
    window.addEventListener('error', preventError)
    try {
      render(
        <ErrorBoundary>
          <Probe />
        </ErrorBoundary>,
      )
    } finally {
      window.removeEventListener('error', preventError)
    }
    expect(screen.getByTestId('error')).toHaveTextContent(
      'useTheme must be used within ThemeProvider',
    )
  })
})
