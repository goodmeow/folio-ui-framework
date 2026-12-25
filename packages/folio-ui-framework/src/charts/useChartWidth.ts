import { useEffect, useRef, useState, type RefObject } from 'react'

function safeFallbackWidth(fallbackWidth: number): number {
  if (!Number.isFinite(fallbackWidth) || fallbackWidth <= 0) return 1
  return Math.max(1, Math.round(fallbackWidth))
}

function resolveWidth(raw: number | null | undefined, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
    return fallback
  }
  return Math.max(1, Math.round(raw))
}

export interface UseChartWidthResult<T extends HTMLElement> {
  containerRef: RefObject<T>
  width: number
}

export function useChartWidth<T extends HTMLElement = HTMLElement>(
  fallbackWidth: number,
): UseChartWidthResult<T> {
  const containerRef = useRef<T>(null)
  const fallback = safeFallbackWidth(fallbackWidth)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    if (
      typeof window === 'undefined' ||
      typeof ResizeObserver === 'undefined'
    ) {
      setWidth(fallback)
      return
    }

    const apply = (raw: number | null | undefined) => {
      setWidth(resolveWidth(raw, fallback))
    }

    const initial = element.getBoundingClientRect?.().width
    if (typeof initial === 'number' && initial > 0) apply(initial)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1]
      if (!entry) return
      const contentWidth = entry.contentRect?.width
      if (
        typeof contentWidth === 'number' &&
        Number.isFinite(contentWidth) &&
        contentWidth > 0
      ) {
        apply(contentWidth)
        return
      }
      apply(entry.target?.getBoundingClientRect?.().width)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [fallback])

  return { containerRef, width }
}
