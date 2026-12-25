import { createContext, useEffect, useState, type ReactNode } from 'react'
import { applyTheme, resolveInitialTheme } from './theme'
import {
  FOLIO_THEMES,
  FOLIO_THEME_STORAGE_KEY,
  isFolioThemeId,
  type FolioTheme,
  type FolioThemeId,
} from './themes'

export interface ThemeContextValue {
  theme: FolioThemeId
  setTheme: (theme: FolioThemeId) => void
  themes: readonly FolioTheme[]
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export interface ThemeProviderProps {
  defaultTheme?: FolioThemeId
  storageKey?: string
  persist?: boolean
  children: ReactNode
}

function prefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
}

function readSavedTheme(storageKey: string): string | null {
  try {
    return window.localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

export function ThemeProvider({
  defaultTheme,
  storageKey = FOLIO_THEME_STORAGE_KEY,
  persist = true,
  children,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<FolioThemeId>(() => {
    const saved = persist !== false ? readSavedTheme(storageKey) : null
    return resolveInitialTheme(saved ?? defaultTheme, prefersDark())
  })

  useEffect(() => {
    applyTheme(theme, { animate: false, persist, storageKey })
  }, [])

  const setTheme = (next: FolioThemeId) => {
    if (!isFolioThemeId(next)) return
    applyTheme(next, { animate: true, persist, storageKey })
    setThemeState(next)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: FOLIO_THEMES }}>
      {children}
    </ThemeContext.Provider>
  )
}
