import { useEffect, useState } from 'react'

export interface UseCountUpOptions {
  duration?: number
  enabled?: boolean
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function useCountUp(
  target: number,
  { duration = 900, enabled = true }: UseCountUpOptions = {},
): number {
  const shouldAnimate = enabled && duration > 0 && !prefersReducedMotion()
  const [value, setValue] = useState(() => (shouldAnimate ? 0 : target))

  useEffect(() => {
    if (!shouldAnimate) return

    setValue(0)
    let frame: number | null = null
    let start: number | null = null

    const step = (timestamp: number) => {
      if (start === null) start = timestamp
      const elapsed = timestamp - start
      const progress = Math.min(1, elapsed / duration)

      if (progress >= 1) {
        setValue(target)
        frame = null
        return
      }

      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)

    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [target, duration, shouldAnimate])

  return shouldAnimate ? value : target
}
