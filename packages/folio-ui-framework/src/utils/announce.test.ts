import { afterEach, describe, expect, it, vi } from 'vitest'
import { announce } from './announce'

afterEach(() => {
  vi.unstubAllGlobals()
  for (const node of document.querySelectorAll('[data-folio-live-region]')) {
    node.remove()
  }
})

describe('announce', () => {
  it('lazily creates one polite atomic live region in document.body', () => {
    announce('Issue loaded')

    const regions = document.querySelectorAll('[data-folio-live-region]')
    expect(regions).toHaveLength(1)

    const region = regions[0]
    expect(region.parentElement).toBe(document.body)
    expect(region).toHaveClass('folio-sr-only')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-atomic', 'true')
    expect(region.textContent).toBe('Issue loaded')
  })

  it('reuses the same live region and replaces its text on later calls', () => {
    announce('First')
    const first = document.querySelector('[data-folio-live-region]')

    announce('Second')

    const regions = document.querySelectorAll('[data-folio-live-region]')
    expect(regions).toHaveLength(1)
    expect(regions[0]).toBe(first)
    expect(first?.textContent).toBe('Second')
  })

  it('is a no-op when document is unavailable', () => {
    vi.stubGlobal('document', undefined)

    expect(() => announce('Ignored')).not.toThrow()
  })
})
