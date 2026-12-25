import { useEffect, useRef, useState, type RefObject } from 'react'

export interface UseRevealOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
  disabled?: boolean
}

export interface RevealState<T extends HTMLElement = HTMLElement> {
  ref: RefObject<T>
  revealed: boolean
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function shouldRevealImmediately(disabled: boolean): boolean {
  return (
    disabled ||
    prefersReducedMotion() ||
    typeof IntersectionObserver !== 'function'
  )
}

export function useReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.2,
  rootMargin = '0px 0px -10% 0px',
  once = true,
  disabled = false,
}: UseRevealOptions = {}): RevealState<T> {
  const ref = useRef<T>(null)
  const [revealed, setRevealed] = useState(() =>
    shouldRevealImmediately(disabled),
  )

  useEffect(() => {
    const markRevealed = () => {
      try {
        ref.current?.classList.add('is-in')
      } catch {
        // The element may be unavailable in restricted environments.
      }
      setRevealed(true)
    }

    if (shouldRevealImmediately(disabled)) {
      markRevealed()
      return
    }

    const element = ref.current
    if (!element) {
      setRevealed(true)
      return
    }

    let observer: IntersectionObserver | null = null
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        markRevealed()
        if (once) observer?.disconnect()
      },
      { threshold, rootMargin },
    )
    observer.observe(element)

    return () => observer?.disconnect()
  }, [disabled, once, rootMargin, threshold])

  return { ref, revealed }
}
