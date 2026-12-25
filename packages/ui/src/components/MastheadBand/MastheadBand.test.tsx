import { createRef } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import { MastheadBand } from './MastheadBand'

vi.mock('../../hooks/useScrollProgress', () => ({
  useScrollProgress: vi.fn(),
}))

const mockedScrollProgress = vi.mocked(useScrollProgress)

const sections = [
  { id: 'opening', label: 'Opening' },
  { id: 'machine', label: 'The Quiet Machine' },
  { id: 'closing', label: 'Closing' },
] as const

beforeEach(() => {
  mockedScrollProgress.mockReset()
  mockedScrollProgress.mockReturnValue(0)
})

function progressBar(container: HTMLElement) {
  const bar = container.querySelector<HTMLElement>('.folio-band-progress')
  expect(bar).not.toBeNull()
  return bar as HTMLElement
}

describe('MastheadBand', () => {
  it('renders folio, title, logo, action, and omits optional controls when not given', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const { container } = render(
      <MastheadBand
        folio="002"
        title="The Quiet Machine"
        logo={<span>FOLIO</span>}
        actionLabel="Share"
        onAction={onAction}
        previewProgress={0.5}
      />,
    )

    expect(container.querySelector('.folio-band-folio')).toHaveTextContent('002')
    expect(container.querySelector('.folio-band-title')).toHaveTextContent(
      'The Quiet Machine',
    )

    const logotype = container.querySelector('.folio-band-logotype')
    expect(logotype).not.toBeNull()
    expect(logotype).toHaveTextContent('FOLIO')
    expect(logotype).toHaveTextContent('The Quiet Machine')

    const action = screen.getByRole('button', { name: 'Share' })
    expect(action).toHaveClass('folio-band-btn')
    await user.click(action)
    expect(onAction).toHaveBeenCalledTimes(1)

    expect(container.querySelector('.folio-band-pager')).toBeNull()
    expect(container.querySelector('.folio-band-pager-toggle')).toBeNull()
    expect(container.querySelector('.folio-band-pager-dropdown')).toBeNull()
    expect(mockedScrollProgress).toHaveReturnedWith(0)
    expect(progressBar(container)).toHaveStyle('transform: scaleX(0.5)')
  })

  it('renders pager buttons with aria-current and active circle, and calls onNavigate', () => {
    const onNavigate = vi.fn()
    const { container } = render(
      <MastheadBand
        folio="002"
        title="The Quiet Machine"
        sections={sections}
        activeSection={1}
        onNavigate={onNavigate}
        previewProgress={0}
      />,
    )

    const pager = container.querySelector<HTMLElement>('.folio-band-pager')
    expect(pager).not.toBeNull()
    const buttons = within(pager as HTMLElement).getAllByRole('button')
    expect(buttons).toHaveLength(3)

    expect(buttons[0]).not.toHaveAttribute('aria-current')
    expect(buttons[0]).not.toHaveClass('folio-pager-active')
    expect(buttons[0].querySelector('.folio-pager-circle')).toBeNull()

    expect(buttons[1]).toHaveAttribute('aria-current', 'page')
    expect(buttons[1]).toHaveClass('folio-pager-active')
    expect(buttons[1].querySelector('.folio-pager-circle')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(buttons[1]).toHaveTextContent('02')

    expect(buttons[2]).not.toHaveAttribute('aria-current')

    fireEvent.click(buttons[2])
    fireEvent.click(buttons[0])
    expect(onNavigate.mock.calls).toEqual([[2], [0]])
  })

  it('clamps an out-of-range activeSection across pager, dropdown, and toggle label', () => {
    const { container } = render(
      <MastheadBand
        folio="002"
        title="The Quiet Machine"
        sections={sections}
        activeSection={99}
        previewProgress={0}
      />,
    )

    const pager = container.querySelector<HTMLElement>('.folio-band-pager')
    const buttons = within(pager as HTMLElement).getAllByRole('button')
    expect(buttons[0]).not.toHaveAttribute('aria-current')
    expect(buttons[2]).toHaveAttribute('aria-current', 'page')
    expect(buttons[2]).toHaveClass('folio-pager-active')

    const toggle = container.querySelector<HTMLButtonElement>(
      '.folio-band-pager-toggle',
    )
    expect(toggle).toHaveTextContent('Section 03 / 03')
    fireEvent.click(toggle as HTMLButtonElement)

    const dropdown = container.querySelector<HTMLElement>(
      '.folio-band-pager-dropdown',
    )
    const items = within(dropdown as HTMLElement).getAllByRole('button')
    expect(items[0]).not.toHaveAttribute('aria-current')
    expect(items[2]).toHaveAttribute('aria-current', 'page')
  })

  it('toggles the mobile pager dropdown and navigates from it', () => {
    const onNavigate = vi.fn()
    const { container } = render(
      <MastheadBand
        folio="002"
        title="The Quiet Machine"
        sections={sections}
        activeSection={0}
        onNavigate={onNavigate}
        previewProgress={0}
      />,
    )

    const toggle = container.querySelector<HTMLButtonElement>(
      '.folio-band-pager-toggle',
    )
    expect(toggle).not.toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).not.toHaveAttribute('aria-controls')
    expect(container.querySelector('.folio-band-pager-dropdown')).toBeNull()

    fireEvent.click(toggle as HTMLButtonElement)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    const dropdown = container.querySelector<HTMLElement>(
      '.folio-band-pager-dropdown',
    )
    expect(dropdown).not.toBeNull()
    expect(dropdown?.tagName).toBe('UL')
    expect(toggle).toHaveAttribute('aria-controls', dropdown?.id ?? '')
    expect(dropdown).toHaveAttribute('id', toggle?.getAttribute('aria-controls') ?? '')

    const items = within(dropdown as HTMLElement).getAllByRole('button')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveAttribute('aria-current', 'page')
    expect(items[0]).toHaveTextContent('01')
    expect(items[0]).toHaveTextContent('Opening')

    items[1].focus()
    fireEvent.click(items[1])
    expect(onNavigate).toHaveBeenCalledWith(1)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).not.toHaveAttribute('aria-controls')
    expect(toggle).toHaveFocus()
    expect(container.querySelector('.folio-band-pager-dropdown')).toBeNull()

    fireEvent.click(toggle as HTMLButtonElement)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(toggle as HTMLButtonElement, { key: 'Escape' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()

    fireEvent.click(toggle as HTMLButtonElement)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle as HTMLButtonElement)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('clamps previewProgress and falls back to useScrollProgress', () => {
    const { container, rerender } = render(
      <MastheadBand
        folio="001"
        title="Report"
        previewProgress={0.5}
      />,
    )
    mockedScrollProgress.mockReturnValue(0.9)
    expect(progressBar(container)).toHaveStyle('transform: scaleX(0.5)')

    rerender(
      <MastheadBand folio="001" title="Report" previewProgress={1.4} />,
    )
    expect(progressBar(container)).toHaveStyle('transform: scaleX(1)')

    rerender(
      <MastheadBand folio="001" title="Report" previewProgress={-0.2} />,
    )
    expect(progressBar(container)).toHaveStyle('transform: scaleX(0)')

    mockedScrollProgress.mockReturnValue(0.35)
    rerender(<MastheadBand folio="001" title="Report" />)
    expect(progressBar(container)).toHaveStyle('transform: scaleX(0.35)')
  })

  it('forwards ref to the header, merges className, and spreads native attributes', () => {
    const ref = createRef<HTMLElement>()
    render(
      <MastheadBand
        ref={ref}
        folio="001"
        title="Report"
        className="custom-band"
        data-testid="band"
        aria-label="Masthead"
        previewProgress={0}
      />,
    )

    const header = screen.getByTestId('band')
    expect(header.tagName).toBe('HEADER')
    expect(header).toHaveClass('folio-band', 'custom-band')
    expect(header).toHaveAttribute('aria-label', 'Masthead')
    expect(ref.current).toBe(header)
    expect(MastheadBand.displayName).toBe('FolioMastheadBand')
  })
})
