import { useSyncExternalStore } from 'react'

let currentSnapshot = 0
let frameId: number | null = null
const subscribers = new Set<() => void>()

function readProgress(): number {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return 0
  }
  const max = document.documentElement.scrollHeight - window.innerHeight
  if (max <= 0) return 0
  return Math.min(1, Math.max(0, window.scrollY / max))
}

function notify() {
  frameId = null
  const next = readProgress()
  if (Object.is(next, currentSnapshot)) return
  currentSnapshot = next
  for (const subscriber of subscribers) subscriber()
}

function scheduleUpdate() {
  if (frameId !== null) return
  frameId = requestAnimationFrame(notify)
}

function subscribe(callback: () => void): () => void {
  if (subscribers.size === 0) {
    currentSnapshot = readProgress()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
  }

  subscribers.add(callback)

  return () => {
    subscribers.delete(callback)
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (frameId !== null) {
        cancelAnimationFrame(frameId)
        frameId = null
      }
      currentSnapshot = 0
    }
  }
}

function getSnapshot(): number {
  return currentSnapshot
}

function getServerSnapshot(): number {
  return 0
}

export function useScrollProgress(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
