import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders a span with the follow variant by default', () => {
    render(<Badge>Follow</Badge>)
    const badge = screen.getByText('Follow')
    expect(badge.tagName).toBe('SPAN')
    expect(badge).toHaveClass('folio-badge', 'folio-badge--follow')
    expect(badge).toHaveTextContent('Follow')
  })

  it.each(['gift', 'sub', 'follow', 'share', 'join', 'band'] as const)(
    'maps the %s variant to its class',
    (variant) => {
      render(<Badge variant={variant}>{variant}</Badge>)
      expect(screen.getByText(variant)).toHaveClass(
        'folio-badge',
        `folio-badge--${variant}`,
      )
    },
  )

  it('merges a custom className, spreads native props, and forwards a ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <Badge
        ref={ref}
        variant="gift"
        className="custom"
        aria-label="Gift badge"
        data-testid="badge"
      >
        Gift
      </Badge>,
    )
    const badge = screen.getByTestId('badge')
    expect(badge).toHaveClass('folio-badge', 'folio-badge--gift', 'custom')
    expect(badge).toHaveAttribute('aria-label', 'Gift badge')
    expect(ref.current).toBe(badge)
    expect(ref.current).toBeInstanceOf(HTMLSpanElement)
    expect(Badge.displayName).toBe('FolioBadge')
  })
})
