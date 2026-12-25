import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GridOverlay } from './GridOverlay'

describe('GridOverlay', () => {
  it('renders nothing when hidden or by default', () => {
    const { container, rerender } = render(<GridOverlay />)
    expect(container).toBeEmptyDOMElement()

    rerender(<GridOverlay visible={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders a hidden twelve-column grid when visible', () => {
    const { container } = render(<GridOverlay visible />)

    const overlay = container.querySelector('.folio-grid-overlay')
    expect(overlay).not.toBeNull()
    expect(overlay).toHaveAttribute('aria-hidden', 'true')

    const columns = container.querySelectorAll('.folio-grid-overlay-col')
    expect(columns).toHaveLength(12)
    for (const column of columns) {
      expect(column.tagName).toBe('SPAN')
    }
  })
})
