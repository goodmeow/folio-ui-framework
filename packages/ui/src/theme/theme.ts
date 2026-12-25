import {
  DARK_FOLIO_THEME,
  DEFAULT_FOLIO_THEME,
  FOLIO_THEME_STORAGE_KEY,
  isFolioThemeId,
  type FolioThemeId,
} from './themes'

export interface ApplyThemeOptions {
  animate?: boolean
  persist?: boolean
  storageKey?: string
}

let fadeTimer: number | null = null

export function resolveInitialTheme(
  saved?: string | null,
  prefersDark = false,
): FolioThemeId {
  if (isFolioThemeId(saved)) return saved
  return prefersDark ? DARK_FOLIO_THEME : DEFAULT_FOLIO_THEME
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function clearFade(root: HTMLElement): void {
  if (fadeTimer !== null) {
    window.clearTimeout(fadeTimer)
    fadeTimer = null
  }
  root.classList.remove('theme-fading')
}

export function applyTheme(
  themeId: string,
  {
    animate = false,
    persist = true,
    storageKey = FOLIO_THEME_STORAGE_KEY,
  }: ApplyThemeOptions = {},
): FolioThemeId {
  const next = isFolioThemeId(themeId) ? themeId : DEFAULT_FOLIO_THEME

  if (persist) {
    try {
      window.localStorage.setItem(storageKey, next)
    } catch {
      // Storage may be unavailable in restricted contexts.
    }
  }

  const root = document.documentElement

  const commit = () => {
    root.dataset.theme = next

    const band = window.getComputedStyle(root).getPropertyValue('--band').trim()
    if (band) {
      let meta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
      )
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute('name', 'theme-color')
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', band)
    }

    document.dispatchEvent(
      new CustomEvent('folio:themechange', { detail: { theme: next } }),
    )
  }

  if (!animate || prefersReducedMotion()) {
    clearFade(root)
    commit()
    return next
  }

  clearFade(root)
  const viewTransition = (
    document as unknown as {
      startViewTransition?: (callback: () => void) => unknown
    }
  ).startViewTransition

  if (typeof viewTransition === 'function') {
    viewTransition.call(document, commit)
    return next
  }

  root.classList.add('theme-fading')
  commit()
  fadeTimer = window.setTimeout(() => {
    root.classList.remove('theme-fading')
    fadeTimer = null
  }, 400)

  return next
}
