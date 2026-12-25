import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Segmented, type SegmentedOption } from './Segmented'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const

const optionsWithDisabled = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week', disabled: true },
  { value: 'month', label: 'Month' },
] as const

describe('Segmented', () => {
  it('renders a labelled group with pressed state and roving tabIndex', () => {
    render(<Segmented options={options} ariaLabel="View" />)
    const group = screen.getByRole('group', { name: 'View' })
    expect(group).toHaveClass('folio-seg-group')
    const buttons = screen.getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['Day', 'Week', 'Month'])
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[0]).toHaveAttribute('tabindex', '0')
    expect(buttons[1]).toHaveAttribute('tabindex', '-1')
    expect(buttons[2]).toHaveAttribute('tabindex', '-1')
    for (const button of buttons) {
      expect(button).toHaveAttribute('type', 'button')
      expect(button).toHaveClass('folio-seg-btn')
    }
  })

  it('selects the defaultValue initially', () => {
    render(<Segmented options={options} defaultValue="month" />)
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('selects clicked options when uncontrolled and calls onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Segmented options={options} onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Week' }))
    expect(onChange).toHaveBeenCalledWith('week')
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('tabindex', '-1')
  })

  it('reflects controlled value without mutating its own active state', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(
      <Segmented options={options} value="day" onChange={onChange} />,
    )
    await user.click(screen.getByRole('button', { name: 'Week' }))
    expect(onChange).toHaveBeenCalledWith('week')
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    rerender(<Segmented options={options} value="week" onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('does not select or call onChange for disabled options', () => {
    const onChange = vi.fn()
    render(
      <Segmented options={optionsWithDisabled} defaultValue="day" onChange={onChange} />,
    )
    const week = screen.getByRole('button', { name: 'Week' })
    expect(week).toBeDisabled()
    fireEvent.click(week)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(week).toHaveAttribute('aria-pressed', 'false')
  })

  it('moves selection with arrow keys, Home, and End while skipping disabled options', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Segmented
        options={optionsWithDisabled}
        defaultValue="day"
        onChange={onChange}
        ariaLabel="Range"
      />,
    )
    const day = screen.getByRole('button', { name: 'Day' })
    const month = screen.getByRole('button', { name: 'Month' })
    day.focus()

    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('month')
    expect(month).toHaveFocus()
    expect(month).toHaveAttribute('aria-pressed', 'true')
    expect(day).toHaveAttribute('aria-pressed', 'false')
    expect(month).toHaveAttribute('tabindex', '0')
    expect(day).toHaveAttribute('tabindex', '-1')

    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('day')
    expect(day).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith('month')
    expect(month).toHaveFocus()

    await user.keyboard('{Home}')
    expect(onChange).toHaveBeenLastCalledWith('day')
    expect(day).toHaveFocus()

    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith('month')
    expect(month).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith('day')
    expect(day).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith('month')
    expect(month).toHaveFocus()
  })

  it('forwards ref, native attributes, and className to the group', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Segmented
        ref={ref}
        options={options}
        className="custom"
        aria-label="View"
        id="seg-1"
      />,
    )
    const group = screen.getByRole('group', { name: 'View' })
    expect(group).toHaveClass('folio-seg-group', 'custom')
    expect(group).toHaveAttribute('id', 'seg-1')
    expect(ref.current).toBe(group)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it('gives the first enabled option the pressed state and tab stop when options arrive after mount', () => {
    const optionsFirstDisabled = [
      { value: 'day', label: 'Day', disabled: true },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
    ] as const
    const { rerender } = render(<Segmented options={[]} ariaLabel="View" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)

    rerender(<Segmented options={optionsFirstDisabled} ariaLabel="View" />)
    const day = screen.getByRole('button', { name: 'Day' })
    const week = screen.getByRole('button', { name: 'Week' })
    const month = screen.getByRole('button', { name: 'Month' })
    expect(day).toHaveAttribute('aria-pressed', 'false')
    expect(day).toHaveAttribute('tabindex', '-1')
    expect(week).toHaveAttribute('aria-pressed', 'true')
    expect(week).toHaveAttribute('tabindex', '0')
    expect(month).toHaveAttribute('aria-pressed', 'false')
    expect(month).toHaveAttribute('tabindex', '-1')
  })

  it('falls back to the first enabled tab stop when a controlled value is disabled or off-list', () => {
    const stringOptions: readonly SegmentedOption[] = optionsWithDisabled
    const { rerender } = render(
      <Segmented options={stringOptions} value="week" ariaLabel="View" />,
    )
    const day = screen.getByRole('button', { name: 'Day' })
    const week = screen.getByRole('button', { name: 'Week' })
    expect(week).toHaveAttribute('aria-pressed', 'true')
    expect(week).toHaveAttribute('tabindex', '-1')
    expect(day).toHaveAttribute('tabindex', '0')

    rerender(
      <Segmented options={stringOptions} value="year" ariaLabel="View" />,
    )
    expect(day).toHaveAttribute('aria-pressed', 'false')
    expect(day).toHaveAttribute('tabindex', '0')
    expect(week).toHaveAttribute('aria-pressed', 'false')
    expect(week).toHaveAttribute('tabindex', '-1')
  })

  it('has no enabled tab stop when every option is disabled', () => {
    render(
      <Segmented
        options={[
          { value: 'day', label: 'Day', disabled: true },
          { value: 'week', label: 'Week', disabled: true },
        ]}
        ariaLabel="View"
      />,
    )
    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('aria-pressed', 'false')
      expect(button).toHaveAttribute('tabindex', '-1')
    }
  })

  it('does not re-fire onChange when clicking or arrowing onto the already-active value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Segmented
        options={options}
        defaultValue="day"
        onChange={onChange}
        ariaLabel="View"
      />,
    )
    const day = screen.getByRole('button', { name: 'Day' })
    await user.click(day)
    expect(onChange).not.toHaveBeenCalled()

    day.focus()
    await user.keyboard('{Home}')
    expect(onChange).not.toHaveBeenCalled()

    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith('week')
    await user.click(screen.getByRole('button', { name: 'Week' }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
