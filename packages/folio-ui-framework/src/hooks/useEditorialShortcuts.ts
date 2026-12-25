import { useEffect, useRef } from 'react'

export interface UseEditorialShortcutsOptions {
  sectionCount?: number
  onNavigate?: (index: number) => void
  onToggleGrid?: () => void
  onEscape?: () => void
  enabled?: boolean
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (target.isContentEditable) return true
  const editable = target.closest('[contenteditable]')
  return editable !== null && editable.getAttribute('contenteditable') !== 'false'
}

export function useEditorialShortcuts({
  sectionCount,
  onNavigate,
  onToggleGrid,
  onEscape,
  enabled = true,
}: UseEditorialShortcutsOptions = {}): void {
  const currentIndex = useRef(0)

  useEffect(() => {
    if (sectionCount === undefined) return
    currentIndex.current = Math.max(
      0,
      Math.min(currentIndex.current, sectionCount - 1),
    )
  }, [sectionCount])

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTypingTarget(event.target)) return

      const count = sectionCount ?? 0
      const hasSections = count > 0 && onNavigate !== undefined
      const baseIndex = Math.min(currentIndex.current, count - 1)

      switch (event.key) {
        case 'j':
        case 'J':
          if (!hasSections) return
          currentIndex.current = Math.min(baseIndex + 1, count - 1)
          onNavigate?.(currentIndex.current)
          return
        case 'k':
        case 'K':
          if (!hasSections) return
          currentIndex.current = Math.max(baseIndex - 1, 0)
          onNavigate?.(currentIndex.current)
          return
        case 'g':
        case 'G':
          onToggleGrid?.()
          return
        case 'Escape':
          onEscape?.()
          return
        default: {
          if (event.key.length !== 1 || event.key < '0' || event.key > '9') return
          if (!hasSections) return
          const index = event.key === '0' ? 9 : Number(event.key) - 1
          if (index >= count) return
          currentIndex.current = index
          onNavigate?.(index)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, sectionCount, onNavigate, onToggleGrid, onEscape])
}
