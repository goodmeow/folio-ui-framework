import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useReveal } from './useReveal'

interface ObserverRecord {
  callback: IntersectionObserverCallback
  options?: IntersectionObserverInit
  observe: ReturnType<typeof vi.fn>
  unobserve: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: reducedMotion && query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  )
}

function mockIntersectionObserver() {
  const instances: ObserverRecord[] = []
  class MockIntersectionObserver {
    callback: IntersectionObserverCallback
    options?: IntersectionObserverInit
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()

    constructor(
      callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      this.callback = callback
      this.options = options
      instances.push(this)
    }
  }
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  return instances
}

function Probe({ onRender }: { onRender?: (revealed: boolean) => void }) {
  const { ref, revealed } = useReveal<HTMLDivElement>()
  onRender?.(revealed)
  return (
    <div ref={ref} data-testid="target">
      <span data-testid="state">{String(revealed)}</span>
    </div>
  )
}

function DisabledProbe() {
  const { ref, revealed } = useReveal<HTMLDivElement>({ disabled: true })
  return (
    <div ref={ref} data-testid="target">
      <span data-testid="state">{String(revealed)}</span>
    </div>
  )
}

describe('useReveal', () => {
  beforeEach(() => {
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('observes with default options and reveals only on intersection', () => {
    const instances = mockIntersectionObserver()

    render(<Probe />)

    expect(instances).toHaveLength(1)
    expect(instances[0].options).toEqual({
      threshold: 0.2,
      rootMargin: '0px 0px -10% 0px',
    })
    expect(instances[0].observe).toHaveBeenCalledWith(
      screen.getByTestId('target'),
    )
    expect(screen.getByTestId('state')).toHaveTextContent('false')
    expect(screen.getByTestId('target')).not.toHaveClass('is-in')
  })

  it('adds is-in and disconnects once intersecting when once is true', () => {
    const instances = mockIntersectionObserver()
    render(<Probe />)

    act(() => {
      instances[0].callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        instances[0] as unknown as IntersectionObserver,
      )
    })

    expect(screen.getByTestId('state')).toHaveTextContent('true')
    expect(screen.getByTestId('target')).toHaveClass('is-in')
    expect(instances[0].disconnect).toHaveBeenCalled()
  })

  it('disconnects on unmount before intersection', () => {
    const instances = mockIntersectionObserver()
    const { unmount } = render(<Probe />)

    unmount()

    expect(instances[0].disconnect).toHaveBeenCalled()
  })

  it('reveals on first render when IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const onRender = vi.fn()

    render(<Probe onRender={onRender} />)

    expect(onRender.mock.calls[0][0]).toBe(true)
    expect(screen.getByTestId('state')).toHaveTextContent('true')
    expect(screen.getByTestId('target')).toHaveClass('is-in')
  })

  it('reveals immediately under reduced motion without observing', () => {
    stubMatchMedia(true)
    const instances = mockIntersectionObserver()
    const onRender = vi.fn()

    render(<Probe onRender={onRender} />)

    expect(instances).toHaveLength(0)
    expect(onRender.mock.calls[0][0]).toBe(true)
    expect(screen.getByTestId('state')).toHaveTextContent('true')
    expect(screen.getByTestId('target')).toHaveClass('is-in')
  })

  it('reveals immediately without observing when disabled', () => {
    const instances = mockIntersectionObserver()

    render(<DisabledProbe />)

    expect(instances).toHaveLength(0)
    expect(screen.getByTestId('state')).toHaveTextContent('true')
    expect(screen.getByTestId('target')).toHaveClass('is-in')
  })
})
