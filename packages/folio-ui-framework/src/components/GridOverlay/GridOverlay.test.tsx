import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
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

  it('forwards ref, merges className, spreads native attributes, and keeps aria-hidden', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <GridOverlay
        ref={ref}
        visible
        id="editorial-grid"
        className="custom-grid"
        data-testid="grid"
        aria-hidden="false"
      />,
    )

    const overlay = screen.getByTestId('grid')
    expect(overlay).toHaveClass('folio-grid-overlay', 'custom-grid')
    expect(overlay).toHaveAttribute('id', 'editorial-grid')
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    expect(ref.current).toBe(overlay)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(GridOverlay.displayName).toBe('FolioGridOverlay')
  })
})
