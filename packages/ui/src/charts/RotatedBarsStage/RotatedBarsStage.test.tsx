import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RotatedBarsStage, type RotatedBarItem } from './RotatedBarsStage'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const items: readonly RotatedBarItem[] = [
  { id: 'alpha', label: 'Alpha', value: 40 },
  { id: 'beta', label: 'Beta', value: 80, series: 'b' },
  { id: 'gamma', label: 'Gamma', value: 20, series: 'c' },
]

function barButtons(container: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    container.querySelectorAll<HTMLButtonElement>('.folio-rot-bar'),
  )
}

function expectNoNonFinite(container: HTMLElement): void {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  expect(container.textContent ?? '').not.toMatch(/NaN|Infinity/)
  for (const element of Array.from(container.querySelectorAll('*'))) {
    for (const attribute of Array.from(element.attributes)) {
      expect(attribute.value).not.toMatch(/NaN|Infinity/)
    }
  }
}

describe('RotatedBarsStage', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders one height-scaled button per item with rotated numerals', () => {
    const { container } = render(
      <RotatedBarsStage items={items} title="Channel share" />,
    )

    const bars = container.querySelector('.folio-rot-bars')
    expect(bars).not.toBeNull()
    expect(bars).toHaveAttribute('role', 'group')

    const buttons = barButtons(container)
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveClass('folio-rot-bar--a')
    expect(buttons[1]).toHaveClass('folio-rot-bar--b')
    expect(buttons[2]).toHaveClass('folio-rot-bar--c')
    expect(buttons[0]).toHaveAttribute('type', 'button')
    expect(buttons[0]).toHaveAttribute('aria-label', 'Alpha: 40')
    expect(buttons[0].style.height).toBe('50%')
    expect(buttons[1].style.height).toBe('100%')
    expect(buttons[2].style.height).toBe('25%')

    for (const button of buttons) {
      const base = button.querySelector(':scope > .folio-rot-numeral')
      const overlay = button.querySelector(
        '.folio-rot-clip > .folio-rot-numeral',
      )
      expect(base).not.toBeNull()
      expect(overlay).not.toBeNull()
      expect(base?.textContent).toBe(overlay?.textContent)
    }
    expect(buttons[0].querySelector('.folio-rot-numeral')?.textContent).toBe(
      '40',
    )

    const labels = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-rot-label'),
    )
    expect(labels.map((label) => label.textContent)).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ])
    for (const label of labels) {
      expect(label).toHaveAttribute('aria-hidden', 'true')
      expect(label.closest('.folio-rot-clip')).toBeNull()
      expect(label.closest('button')).toBeNull()
    }
  })

  it('uses the provided max and defaults the series class to a', () => {
    const { container } = render(
      <RotatedBarsStage items={items} max={100} />,
    )
    const buttons = barButtons(container)
    expect(buttons[0].style.height).toBe('40%')
    expect(buttons[1].style.height).toBe('80%')
    expect(buttons[2].style.height).toBe('20%')

    const { container: single } = render(
      <RotatedBarsStage items={[{ id: 'x', label: 'Only', value: 5 }]} />,
    )
    const [only] = barButtons(single)
    expect(only).toHaveClass('folio-rot-bar--a')
    expect(only.style.height).toBe('100%')
  })

  it('calls onSelect and announces on click', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <RotatedBarsStage items={items} onSelect={onSelect} />,
    )
    fireEvent.click(barButtons(container)[1])
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith({
      id: 'beta',
      label: 'Beta',
      value: 80,
    })
    expect(announceMock).toHaveBeenCalledWith('Beta: 80')
  })

  it('activates with Enter and Space', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <RotatedBarsStage items={items} onSelect={onSelect} />,
    )
    const first = barButtons(container)[0]

    fireEvent.keyDown(first, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenLastCalledWith({
      id: 'alpha',
      label: 'Alpha',
      value: 40,
    })
    expect(announceMock).toHaveBeenLastCalledWith('Alpha: 40')

    fireEvent.keyDown(first, { key: ' ' })
    expect(onSelect).toHaveBeenCalledTimes(2)

    fireEvent.keyDown(first, { key: 'Tab' })
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('activates once per user-event Enter and Space keypress', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { container } = render(
      <RotatedBarsStage items={items} onSelect={onSelect} />,
    )
    const first = barButtons(container)[0]
    first.focus()

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state when there are no items', () => {
    const { container } = render(<RotatedBarsStage items={[]} />)
    const empty = container.querySelector('.folio-chart-empty')
    expect(empty).not.toBeNull()
    expect(empty?.textContent).toMatch(/no data/i)
    expect(barButtons(container)).toHaveLength(0)
  })

  it('handles zero, negative, and non-finite values with safe fallbacks', () => {
    const { container } = render(
      <RotatedBarsStage
        items={[
          { id: 'zero', label: 'Zero', value: 0 },
          { id: 'neg', label: 'Negative', value: -15, series: 'b' },
          { id: 'nan', label: 'Non-finite', value: Number.NaN, series: 'c' },
        ]}
      />,
    )
    const buttons = barButtons(container)
    expect(buttons).toHaveLength(3)
    expectNoNonFinite(container)
    for (const button of buttons) {
      expect(button.style.height).toBe('0%')
      expect(button.style.minHeight).toBe('var(--s-4, 4px)')
      expect(button.tagName).toBe('BUTTON')
      expect(button).toHaveAttribute('aria-label')
      expect(button).not.toHaveAttribute('disabled')
      button.focus()
      expect(document.activeElement).toBe(button)
    }
    const labels = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-rot-label'),
    )
    expect(labels.map((label) => label.textContent)).toEqual([
      'Zero',
      'Negative',
      'Non-finite',
    ])
    for (const label of labels) {
      expect(label.closest('button')).toBeNull()
      expect(label.closest('.folio-rot-clip')).toBeNull()
    }

    const { container: zeroMax } = render(
      <RotatedBarsStage
        items={[{ id: 'zero', label: 'Zero', value: 0 }]}
        max={0}
      />,
    )
    expectNoNonFinite(zeroMax)
    expect(barButtons(zeroMax)[0].style.height).toBe('0%')
  })
})
