import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountUp } from './useCountUp'

let now = 0
let frames: Array<{ id: number; callback: FrameRequestCallback }> = []
let nextFrameId = 1
let cancelFrame: ReturnType<typeof vi.fn>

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

function advanceTo(time: number) {
  now = time
  const queued = frames
  frames = []
  for (const frame of queued) frame.callback(time)
}

describe('useCountUp', () => {
  beforeEach(() => {
    now = 0
    frames = []
    nextFrameId = 1
    stubMatchMedia(false)
    vi.spyOn(performance, 'now').mockImplementation(() => now)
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
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('eases out to the target over the duration', () => {
    const { result } = renderHook(() =>
      useCountUp(1000, { duration: 1000, enabled: true }),
    )

    expect(result.current).toBe(0)
    expect(frames).toHaveLength(1)

    act(() => advanceTo(0))
    expect(result.current).toBe(0)

    act(() => advanceTo(500))
    expect(result.current).toBeGreaterThan(0)
    expect(result.current).toBeLessThan(1000)
    expect(result.current).toBeCloseTo(875, 5)

    act(() => advanceTo(1000))
    expect(result.current).toBe(1000)
    expect(frames).toHaveLength(0)
  })

  it('uses a default duration of 900ms', () => {
    const { result } = renderHook(() => useCountUp(200))

    act(() => advanceTo(0))
    act(() => advanceTo(899))
    expect(result.current).toBeLessThan(200)

    act(() => advanceTo(900))
    expect(result.current).toBe(200)
  })

  it('returns the target on first render under reduced motion', () => {
    stubMatchMedia(true)

    const { result } = renderHook(() => useCountUp(1000))

    expect(result.current).toBe(1000)
    expect(frames).toHaveLength(0)
  })

  it('returns the target immediately for a zero duration', () => {
    const { result } = renderHook(() =>
      useCountUp(1000, { duration: 0, enabled: true }),
    )

    expect(result.current).toBe(1000)
    expect(frames).toHaveLength(0)
  })

  it('returns the target when disabled', () => {
    const { result } = renderHook(() =>
      useCountUp(1000, { enabled: false }),
    )

    expect(result.current).toBe(1000)
    expect(frames).toHaveLength(0)
  })

  it('cancels the pending frame on unmount', () => {
    const { result, unmount } = renderHook(() => useCountUp(750))

    expect(result.current).toBe(0)
    expect(frames).toHaveLength(1)
    const frameId = frames[0].id

    unmount()

    expect(cancelFrame).toHaveBeenCalledWith(frameId)
    expect(frames).toHaveLength(0)
  })

  it('restarts from zero and lands on a changed target', () => {
    const { result, rerender } = renderHook(
      ({ target }) => useCountUp(target, { duration: 1000 }),
      { initialProps: { target: 100 } },
    )

    act(() => advanceTo(0))
    act(() => advanceTo(500))
    expect(result.current).toBeCloseTo(87.5, 5)

    rerender({ target: 400 })
    expect(result.current).toBe(0)
    expect(frames).toHaveLength(1)

    act(() => advanceTo(500))
    expect(result.current).toBe(0)
    act(() => advanceTo(1000))
    expect(result.current).toBeCloseTo(350, 5)
    act(() => advanceTo(1500))
    expect(result.current).toBe(400)
  })
})
