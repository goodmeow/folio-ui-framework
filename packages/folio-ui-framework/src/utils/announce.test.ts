import { afterEach, describe, expect, it, vi } from 'vitest'
import { waitFor } from '@testing-library/react'
import { announce } from './announce'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  for (const node of document.querySelectorAll('[data-folio-live-region]')) {
    node.remove()
  }
})

describe('announce', () => {
  it('lazily creates an empty polite atomic live region and fills it asynchronously', async () => {
    announce('Issue loaded')

    const regions = document.querySelectorAll('[data-folio-live-region]')
    expect(regions).toHaveLength(1)

    const region = regions[0]
    expect(region.parentElement).toBe(document.body)
    expect(region).toHaveClass('folio-sr-only')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-atomic', 'true')
    expect(region.textContent).toBe('')

    await waitFor(() => expect(region.textContent).toBe('Issue loaded'))
  })

  it('reuses the same live region and replaces its text on later calls', async () => {
    announce('First')
    const first = document.querySelector('[data-folio-live-region]')
    await waitFor(() => expect(first?.textContent).toBe('First'))

    announce('Second')
    expect(first?.textContent).toBe('')
    await waitFor(() => expect(first?.textContent).toBe('Second'))

    const regions = document.querySelectorAll('[data-folio-live-region]')
    expect(regions).toHaveLength(1)
    expect(regions[0]).toBe(first)
  })

  it('clears and re-announces repeated identical messages', async () => {
    announce('Same message')
    const region = document.querySelector('[data-folio-live-region]')
    expect(region).not.toBeNull()
    await waitFor(() => expect(region?.textContent).toBe('Same message'))

    announce('Same message')
    expect(region?.textContent).toBe('')
    await waitFor(() => expect(region?.textContent).toBe('Same message'))
  })

  it('falls back to setTimeout when requestAnimationFrame is unavailable', () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', undefined)

    announce('Fallback')
    const region = document.querySelector('[data-folio-live-region]')
    expect(region?.textContent).toBe('')

    vi.runAllTimers()
    expect(region?.textContent).toBe('Fallback')
  })

  it('is a no-op when document is unavailable', () => {
    vi.stubGlobal('document', undefined)

    expect(() => announce('Ignored')).not.toThrow()
  })
})
