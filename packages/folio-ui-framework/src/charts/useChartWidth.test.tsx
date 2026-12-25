import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useChartWidth } from './useChartWidth'

class MockResizeObserver {
  static instances: MockResizeObserver[] = []
  callback: ResizeObserverCallback
  targets: Element[] = []
  disconnected = false

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    MockResizeObserver.instances.push(this)
  }

  observe(target: Element) {
    this.targets.push(target)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  trigger(width: number) {
    const target = this.targets[0]
    const entry = {
      contentRect: { width } as DOMRectReadOnly,
      target,
    } as ResizeObserverEntry
    this.callback([entry], this as unknown as ResizeObserver)
  }

  triggerEntry(entry: ResizeObserverEntry) {
    this.callback([entry], this as unknown as ResizeObserver)
  }
}

function Probe({ fallbackWidth = 480 }: { fallbackWidth?: number }) {
  const { containerRef, width } = useChartWidth<HTMLDivElement>(fallbackWidth)
  return (
    <div ref={containerRef} data-testid="container">
      <span data-testid="width">{width}</span>
    </div>
  )
}

describe('useChartWidth', () => {
  beforeEach(() => {
    MockResizeObserver.instances = []
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('updates width from ResizeObserver contentRect and disconnects on unmount', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    const { unmount } = render(<Probe fallbackWidth={480} />)
    expect(screen.getByTestId('width')).toHaveTextContent('480')

    const observer = MockResizeObserver.instances[0]
    expect(observer).toBeDefined()
    expect(observer.targets[0]).toBe(screen.getByTestId('container'))

    act(() => observer.trigger(320.4))
    expect(screen.getByTestId('width')).toHaveTextContent('320')

    act(() => observer.trigger(318.6))
    expect(screen.getByTestId('width')).toHaveTextContent('319')

    act(() => observer.trigger(0.2))
    expect(screen.getByTestId('width')).toHaveTextContent('1')

    act(() => observer.trigger(260))
    expect(screen.getByTestId('width')).toHaveTextContent('260')
    expect(observer.disconnected).toBe(false)

    unmount()
    expect(observer.disconnected).toBe(true)
  })

  it('uses the fallback when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    render(<Probe fallbackWidth={480} />)
    expect(screen.getByTestId('width')).toHaveTextContent('480')
  })

  it('falls back for zero, negative, and non-finite observed widths', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    render(<Probe fallbackWidth={480} />)
    const observer = MockResizeObserver.instances[0]
    expect(observer).toBeDefined()

    for (const badWidth of [0, -20, Number.NaN, Number.POSITIVE_INFINITY]) {
      act(() => observer.trigger(badWidth))
      expect(screen.getByTestId('width')).toHaveTextContent('480')
    }
  })

  it('falls back to the target rect when contentRect width is zero', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    render(<Probe fallbackWidth={480} />)
    const observer = MockResizeObserver.instances[0]
    const container = screen.getByTestId('container')
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
      width: 300,
    } as DOMRect)

    act(() =>
      observer.triggerEntry({
        contentRect: { width: 0 } as DOMRectReadOnly,
        target: container,
      } as unknown as ResizeObserverEntry),
    )
    expect(screen.getByTestId('width')).toHaveTextContent('300')
  })

  it('reads the initial element rect and normalizes invalid fallbacks', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 350,
    } as DOMRect)
    render(<Probe fallbackWidth={480} />)
    expect(screen.getByTestId('width')).toHaveTextContent('350')

    cleanup()
    vi.restoreAllMocks()
    vi.stubGlobal('ResizeObserver', undefined)
    render(<Probe fallbackWidth={Number.NaN} />)
    expect(screen.getByTestId('width')).toHaveTextContent('1')

    cleanup()
    render(<Probe fallbackWidth={0} />)
    expect(screen.getByTestId('width')).toHaveTextContent('1')
  })
})
