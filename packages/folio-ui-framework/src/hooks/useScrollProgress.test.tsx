import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useScrollProgress } from './useScrollProgress'

let frames: Array<{ id: number; callback: FrameRequestCallback }> = []
let nextFrameId = 1
let cancelFrame: ReturnType<typeof vi.fn>

function spyWindowListeners() {
  return {
    add: vi.spyOn(window, 'addEventListener'),
    remove: vi.spyOn(window, 'removeEventListener'),
  }
}

function setScrollGeometry(
  scrollHeight: number,
  innerHeight: number,
  scrollY: number,
) {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: innerHeight,
  })
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: scrollY,
  })
}

function setScrollY(scrollY: number) {
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: scrollY,
  })
}

function flushFrame(time = 0) {
  const queued = frames
  frames = []
  for (const frame of queued) frame.callback(time)
}

function Probe({ id }: { id: string }) {
  const progress = useScrollProgress()
  return <span data-testid={id}>{progress}</span>
}

describe('useScrollProgress', () => {
  beforeEach(() => {
    frames = []
    nextFrameId = 1
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const id = nextFrameId++
      frames.push({ id, callback })
      return id
    })
    cancelFrame = vi.fn((id: number) => {
      frames = frames.filter((frame) => frame.id !== id)
    })
    vi.stubGlobal('cancelAnimationFrame', cancelFrame)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns zero initially and shares one scroll and resize listener', () => {
    setScrollGeometry(2000, 500, 0)
    const { add } = spyWindowListeners()

    render(
      <>
        <Probe id="a" />
        <Probe id="b" />
      </>,
    )

    expect(screen.getByTestId('a')).toHaveTextContent('0')
    expect(screen.getByTestId('b')).toHaveTextContent('0')

    const scrollCalls = add.mock.calls.filter(([type]) => type === 'scroll')
    const resizeCalls = add.mock.calls.filter(([type]) => type === 'resize')
    expect(scrollCalls).toHaveLength(1)
    expect(resizeCalls).toHaveLength(1)
    expect(scrollCalls[0][2]).toEqual({ passive: true })
  })

  it('updates all consumers after scroll and the shared animation frame', () => {
    setScrollGeometry(2000, 500, 0)
    render(
      <>
        <Probe id="a" />
        <Probe id="b" />
      </>,
    )

    setScrollY(750)
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(frames).toHaveLength(1)

    act(() => flushFrame())

    expect(screen.getByTestId('a')).toHaveTextContent('0.5')
    expect(screen.getByTestId('b')).toHaveTextContent('0.5')
  })

  it('clamps progress between zero and one', () => {
    setScrollGeometry(2000, 500, 0)
    render(<Probe id="a" />)

    setScrollY(5000)
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    act(() => flushFrame())
    expect(screen.getByTestId('a')).toHaveTextContent('1')

    setScrollY(-50)
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    act(() => flushFrame())
    expect(screen.getByTestId('a')).toHaveTextContent('0')
  })

  it('returns zero for a zero-height document', () => {
    setScrollGeometry(500, 500, 0)

    render(<Probe id="a" />)

    expect(screen.getByTestId('a')).toHaveTextContent('0')
  })

  it('removes shared listeners and cancels the pending frame on last unmount', () => {
    setScrollGeometry(2000, 500, 0)
    const { add, remove } = spyWindowListeners()
    const { unmount } = render(
      <>
        <Probe id="a" />
        <Probe id="b" />
      </>,
    )

    setScrollY(300)
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(frames).toHaveLength(1)
    const pendingId = frames[0].id

    unmount()

    const scrollAdds = add.mock.calls.filter(([type]) => type === 'scroll')
    const scrollRemovals = remove.mock.calls.filter(
      ([type]) => type === 'scroll',
    )
    const resizeRemovals = remove.mock.calls.filter(
      ([type]) => type === 'resize',
    )
    expect(scrollRemovals).toHaveLength(1)
    expect(resizeRemovals).toHaveLength(1)
    expect(scrollRemovals[0][1]).toBe(scrollAdds[0][1])
    expect(cancelFrame).toHaveBeenCalledWith(pendingId)
    expect(frames).toHaveLength(0)
  })
})
