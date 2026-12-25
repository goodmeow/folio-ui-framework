import { createRef } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FOLIO_THEMES, FOLIO_THEME_IDS } from '../../theme/themes'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { applyTheme } from '../../theme/theme'
import { ThemePanel } from './ThemePanel'

let showModal: ReturnType<typeof vi.fn>
let close: ReturnType<typeof vi.fn>

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  document.documentElement.classList.remove('theme-fading')
  document.querySelector('meta[name="theme-color"]')?.remove()
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  )
  showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true
  })
  close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false
  })
  HTMLDialogElement.prototype.showModal =
    showModal as unknown as HTMLDialogElement['showModal']
  HTMLDialogElement.prototype.close =
    close as unknown as HTMLDialogElement['close']
})

afterEach(() => {
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.documentElement.classList.remove('theme-fading')
})

function renderPanel(onClose = vi.fn()) {
  const utils = render(
    <ThemeProvider>
      <ThemePanel open onClose={onClose} />
    </ThemeProvider>,
  )
  return { ...utils, onClose }
}

describe('ThemePanel', () => {
  it('renders seven radios with the current theme checked inside the drawer', () => {
    renderPanel()
    const dialog = screen.getByRole('dialog', { name: 'Themes' })
    expect(dialog).toHaveClass('folio-drawer', 'folio-theme-panel')
    expect(screen.getByRole('heading', { name: 'Themes' })).toHaveClass(
      'folio-drawer-title',
    )
    expect(showModal).toHaveBeenCalledTimes(1)

    const radios = screen.getAllByRole('radio') as HTMLInputElement[]
    expect(radios).toHaveLength(7)
    expect(radios.map((radio) => radio.value)).toEqual([...FOLIO_THEME_IDS])
    for (const radio of radios) {
      expect(radio.checked).toBe(radio.value === 'lavender-press')
    }
  })

  it('updates the live theme and checked radio for every theme id', async () => {
    const user = userEvent.setup()
    renderPanel()
    expect(localStorage.getItem('folio-theme')).toBeNull()
    await user.click(
      screen.getByRole('radio', { name: /Newsprint/ }) as HTMLInputElement,
    )
    for (const theme of FOLIO_THEMES) {
      const radio = screen.getByRole('radio', {
        name: new RegExp(theme.label),
      }) as HTMLInputElement
      if (!radio.checked) await user.click(radio)

      expect(radio).toBeChecked()
      expect(document.documentElement.dataset.theme).toBe(theme.id)
      expect(localStorage.getItem('folio-theme')).toBe(theme.id)
      for (const other of screen.getAllByRole('radio') as HTMLInputElement[]) {
        expect(other.checked).toBe(other.value === theme.id)
      }
    }
  })

  it('syncs the checked radio when applyTheme is called externally', () => {
    renderPanel()

    act(() => {
      applyTheme('forest-ochre')
    })

    const radio = screen.getByRole('radio', {
      name: /Forest & Ochre/,
    }) as HTMLInputElement
    expect(radio).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('forest-ochre')
  })

  it('renders a miniature swatch preview from theme swatch tokens for all 7 themes', () => {
    const { container } = renderPanel()
    const swatches = Array.from(
      container.querySelectorAll<HTMLElement>('[data-swatch]'),
    )
    expect(swatches.map((swatch) => swatch.dataset.swatch)).toEqual([
      ...FOLIO_THEME_IDS,
    ])
    for (const [index, swatch] of swatches.entries()) {
      const theme = FOLIO_THEMES[index]
      expect(swatch).toHaveClass('folio-theme-swatch')
      expect(swatch.querySelectorAll('[data-part="band"]')).toHaveLength(1)
      expect(swatch.querySelectorAll('[data-part="text"]')).toHaveLength(1)
      expect(swatch.querySelectorAll('[data-part="bar"]')).toHaveLength(3)
      expect(swatch.querySelectorAll('[data-part="ramp-cell"]')).toHaveLength(6)
      expect(swatch.style.getPropertyValue('--swatch-paper')).toBe(
        theme.swatches[0],
      )
      expect(swatch.style.getPropertyValue('--swatch-band')).toBe(
        theme.swatches[1],
      )
      expect(swatch.style.getPropertyValue('--swatch-a')).toBe(
        theme.swatches[2],
      )
      expect(swatch.style.getPropertyValue('--swatch-b')).toBe(
        theme.swatches[3],
      )
      expect(swatch.style.getPropertyValue('--swatch-c')).toBe(
        theme.swatches[4],
      )
    }
  })

  it('prevents default on cancel and calls onClose', () => {
    const { onClose } = renderPanel()
    const dialog = screen.getByRole('dialog')
    const event = new Event('cancel', { bubbles: true, cancelable: true })
    fireEvent(dialog, event)
    expect(event.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes from the backdrop through the shared drawer behavior', () => {
    const { onClose } = renderPanel()
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes from the outline close button in the footer', async () => {
    const user = userEvent.setup()
    const { onClose } = renderPanel()
    const closeButton = screen.getByRole('button', { name: 'Close' })
    expect(closeButton).toHaveClass('folio-btn', 'folio-btn--outline')
    expect(closeButton.closest('.folio-drawer-footer')).not.toBeNull()

    await user.click(closeButton)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes the native dialog when open becomes false', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <ThemeProvider>
        <ThemePanel open onClose={onClose} />
      </ThemeProvider>,
    )
    rerender(
      <ThemeProvider>
        <ThemePanel open={false} onClose={onClose} />
      </ThemeProvider>,
    )
    expect(close).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('forwards ref to the dialog element and sets displayName', () => {
    const ref = createRef<HTMLDialogElement>()
    render(
      <ThemeProvider>
        <ThemePanel ref={ref} open onClose={vi.fn()} />
      </ThemeProvider>,
    )
    expect(ref.current).toBe(screen.getByRole('dialog'))
    expect(ref.current).toBeInstanceOf(HTMLDialogElement)
    expect(ThemePanel.displayName).toBe('FolioThemePanel')
  })
})
