import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useEditorialShortcuts,
  type UseEditorialShortcutsOptions,
} from './useEditorialShortcuts'

function Shortcuts(options: UseEditorialShortcutsOptions) {
  useEditorialShortcuts(options)
  return null
}

function keydown(target: Window | Element, key: string) {
  fireEvent.keyDown(target, { key })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useEditorialShortcuts', () => {
  it('moves to the next and previous section with j and k, clamped to range', () => {
    const onNavigate = vi.fn()
    render(<Shortcuts sectionCount={5} onNavigate={onNavigate} />)

    keydown(window, 'j')
    keydown(window, 'j')
    keydown(window, 'k')
    expect(onNavigate.mock.calls).toEqual([[1], [2], [1]])

    onNavigate.mockClear()
    for (let i = 0; i < 10; i += 1) keydown(window, 'j')
    expect(onNavigate).toHaveBeenLastCalledWith(4)
    expect(onNavigate.mock.calls.every(([index]) => index <= 4)).toBe(true)

    keydown(window, '1')
    onNavigate.mockClear()
    keydown(window, 'k')
    expect(onNavigate).toHaveBeenCalledWith(0)
  })

  it('navigates with uppercase J and K too', () => {
    const onNavigate = vi.fn()
    render(<Shortcuts sectionCount={5} onNavigate={onNavigate} />)

    keydown(window, 'J')
    keydown(window, 'J')
    keydown(window, 'K')
    expect(onNavigate.mock.calls).toEqual([[1], [2], [1]])
  })

  it('clamps navigation to the new range when sectionCount shrinks', () => {
    const onNavigate = vi.fn()
    const { rerender } = render(
      <Shortcuts sectionCount={5} onNavigate={onNavigate} />,
    )

    keydown(window, '5')
    expect(onNavigate).toHaveBeenLastCalledWith(4)

    onNavigate.mockClear()
    rerender(<Shortcuts sectionCount={2} onNavigate={onNavigate} />)

    keydown(window, 'k')
    expect(onNavigate).toHaveBeenCalledWith(0)
    expect(
      onNavigate.mock.calls.every(([index]) => index >= 0 && index < 2),
    ).toBe(true)

    onNavigate.mockClear()
    keydown(window, 'j')
    expect(onNavigate).toHaveBeenCalledWith(1)
  })

  it('syncs the base index when activeIndex changes externally and clamps when sections shrink', () => {
    const onNavigate = vi.fn()
    const { rerender } = render(
      <Shortcuts sectionCount={5} activeIndex={2} onNavigate={onNavigate} />,
    )

    keydown(window, 'j')
    expect(onNavigate).toHaveBeenLastCalledWith(3)

    onNavigate.mockClear()
    rerender(<Shortcuts sectionCount={5} activeIndex={1} onNavigate={onNavigate} />)
    keydown(window, 'j')
    expect(onNavigate).toHaveBeenLastCalledWith(2)
    onNavigate.mockClear()
    keydown(window, 'k')
    expect(onNavigate).toHaveBeenLastCalledWith(1)

    onNavigate.mockClear()
    rerender(<Shortcuts sectionCount={2} activeIndex={4} onNavigate={onNavigate} />)
    keydown(window, 'j')
    expect(onNavigate).toHaveBeenLastCalledWith(1)
    expect(
      onNavigate.mock.calls.every(([index]) => index >= 0 && index < 2),
    ).toBe(true)
  })

  it('ignores shortcuts while a modal dialog is open', () => {
    const onNavigate = vi.fn()
    const onToggleGrid = vi.fn()
    const onEscape = vi.fn()
    const options: UseEditorialShortcutsOptions = {
      sectionCount: 5,
      onNavigate,
      onToggleGrid,
      onEscape,
    }
    const { rerender } = render(
      <>
        <Shortcuts {...options} />
        <dialog open>
          <button type="button">Inside dialog</button>
        </dialog>
      </>,
    )

    const inside = screen.getByRole('button', { name: 'Inside dialog' })
    for (const key of ['j', 'k', '1', 'g', 'Escape']) keydown(inside, key)
    for (const key of ['j', 'g', 'Escape']) keydown(window, key)

    expect(onNavigate).not.toHaveBeenCalled()
    expect(onToggleGrid).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()

    rerender(<Shortcuts {...options} />)
    keydown(window, 'j')
    expect(onNavigate).toHaveBeenCalledWith(1)
  })

  it('maps numeric keys to section indexes and ignores out-of-range jumps', () => {
    const onNavigate = vi.fn()
    const { rerender } = render(
      <Shortcuts sectionCount={5} onNavigate={onNavigate} />,
    )

    keydown(window, '1')
    keydown(window, '5')
    expect(onNavigate.mock.calls).toEqual([[0], [4]])

    onNavigate.mockClear()
    for (const key of ['0', '6', '7', '8', '9']) keydown(window, key)
    expect(onNavigate).not.toHaveBeenCalled()

    rerender(<Shortcuts sectionCount={10} onNavigate={onNavigate} />)
    keydown(window, '0')
    expect(onNavigate).toHaveBeenCalledWith(9)
  })

  it('toggles the grid on g/G, escapes on Escape, and ignores other keys', () => {
    const onNavigate = vi.fn()
    const onToggleGrid = vi.fn()
    const onEscape = vi.fn()
    render(
      <Shortcuts
        sectionCount={5}
        onNavigate={onNavigate}
        onToggleGrid={onToggleGrid}
        onEscape={onEscape}
      />,
    )

    keydown(window, 'g')
    keydown(window, 'G')
    keydown(window, 'Escape')
    keydown(window, 'x')
    keydown(window, 'Enter')

    expect(onToggleGrid).toHaveBeenCalledTimes(2)
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('ignores shortcuts while typing in form fields or contenteditable elements', () => {
    const onNavigate = vi.fn()
    const onToggleGrid = vi.fn()
    const onEscape = vi.fn()
    render(
      <>
        <Shortcuts
          sectionCount={5}
          onNavigate={onNavigate}
          onToggleGrid={onToggleGrid}
          onEscape={onEscape}
        />
        <input aria-label="Name" />
        <textarea aria-label="Notes" />
        <select aria-label="Section">
          <option>One</option>
        </select>
        <div
          contentEditable
          suppressContentEditableWarning
          data-testid="editor"
        >
          Draft
        </div>
      </>,
    )

    for (const key of ['j', 'J', 'k', 'K', '1', 'g', 'G', 'Escape']) {
      keydown(screen.getByLabelText('Name'), key)
      keydown(screen.getByLabelText('Notes'), key)
      keydown(screen.getByLabelText('Section'), key)
      keydown(screen.getByTestId('editor'), key)
    }

    expect(onNavigate).not.toHaveBeenCalled()
    expect(onToggleGrid).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()

    keydown(window, 'j')
    expect(onNavigate).toHaveBeenCalledWith(1)
  })

  it('does nothing while enabled is false', () => {
    const onNavigate = vi.fn()
    const onToggleGrid = vi.fn()
    const onEscape = vi.fn()
    render(
      <Shortcuts
        enabled={false}
        sectionCount={5}
        onNavigate={onNavigate}
        onToggleGrid={onToggleGrid}
        onEscape={onEscape}
      />,
    )

    keydown(window, 'j')
    keydown(window, 'g')
    keydown(window, 'Escape')

    expect(onNavigate).not.toHaveBeenCalled()
    expect(onToggleGrid).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('attaches one window keydown listener and removes it on unmount', () => {
    const onNavigate = vi.fn()
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(
      <Shortcuts sectionCount={5} onNavigate={onNavigate} />,
    )

    const keydownAdds = add.mock.calls.filter(([type]) => type === 'keydown')
    expect(keydownAdds).toHaveLength(1)

    unmount()

    const keydownRemovals = remove.mock.calls.filter(
      ([type]) => type === 'keydown',
    )
    expect(keydownRemovals).toHaveLength(1)
    expect(keydownRemovals[0][1]).toBe(keydownAdds[0][1])

    keydown(window, 'j')
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
