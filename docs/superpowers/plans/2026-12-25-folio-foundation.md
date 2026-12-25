# Folio UI Framework — Foundation Implementation Plan (Plan 1 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish the `folio-ui-framework` npm workspace, exact Design.md tokens, 7-theme runtime (provider/hooks/zero-FOUC), contrast gate, editorial layout primitives, and reveal/count-up/scroll hooks.

**Architecture:** Single ESM library package in an npm workspace, TypeScript strict, React 18 peer dependency, Vitest + jsdom + Testing Library. Plain CSS custom properties from `Design.md` with `.folio-` component classes; theme state is document-level only (`document.documentElement`).

**Tech Stack:** Node 24, npm workspaces, Vite 7, React 18.3+, TypeScript strict, Vitest 4, jsdom, @testing-library/react, user-event, jest-dom.

**Spec:** [`docs/superpowers/specs/2026-12-25-folio-react-framework-design.md`](../specs/2026-12-25-folio-react-framework-design.md) (Design authority: [`Design.md`](../../../Design.md))

This is **Plan 1 of 7** covering Milestone 1 (Foundation) of the spec. Later plans cover primitives, overlays/shell, data tables, core charts, advanced charts, and docs/packaging.

## Global Constraints

- `Design.md` is the sole visual authority; exact token values, theme CSS, type scale, spacing, motion tokens come from it verbatim.
- Stack: Node 24, npm workspaces, Vite 7, React 18.3+ (peer `>=18.3.0 <20`), TypeScript strict, Vitest, jsdom, @testing-library/react, user-event, @testing-library/jest-dom.
- ESM-only; declarations via `tsc` (build/export verification comes in Plan 7).
- CSS class prefix `folio-`; public CSS custom properties stay unprefixed exactly as in `Design.md`.
- Theme ids strictly allowlisted to the 7 Design.md themes; invalid values fall back to `lavender-press`. Storage key default `folio-theme`.
- No `dangerouslySetInnerHTML` in library components; `localStorage` access is try/catch guarded.
- Theme is document-level only (`document.documentElement`); no subtree `target` API.
- `styles.css` = tokens + `.folio-` scoped components (no global page restyling); `base.css` = opt-in global typography/focus/reduced-motion.
- No runtime UI dependencies; React/ReactDOM are peer dependencies only.
- All UI copy, docs, logs, tests, and comments are English.
- Working package name `folio-ui-framework`; workspace layout under `/mnt/data/folio`.
- Commit after every task (task-level commits only, by explicit paths).

## Review Focus

1. Custom theme storage key containing `</script>` or quotes must not break out of the inline zero-FOUC script (`getThemeInitScript` test in Task 2).
2. Invalid stored theme, missing storage, or throwing `localStorage` must fall back safely without crashing (`resolveInitialTheme`/`applyTheme` Task 2, `ThemeProvider` Task 3).
3. Reduced motion or missing View Transitions must commit theme changes immediately with no lingering `.theme-fading` timer (`applyTheme` Task 2, `useCountUp` Task 5).
4. Multiple `useScrollProgress` consumers must share one passive scroll/resize listener and clean it up when the last unsubscribes; zero-height documents return `0` (`useScrollProgress` Task 5).
5. Unmount before `IntersectionObserver` fires, or a missing `IntersectionObserver`, must disconnect/fallback and still expose revealed state (`useReveal` Task 5).

---

### Task 1: Workspace Scaffold, Contrast Math, and Tokens

**Files:**
- Create: `/mnt/data/folio/package.json`
- Create: `/mnt/data/folio/.gitignore`
- Create: `/mnt/data/folio/tsconfig.base.json`
- Create: `/mnt/data/folio/packages/folio-ui-framework/package.json`
- Create: `/mnt/data/folio/packages/folio-ui-framework/tsconfig.json`
- Create: `/mnt/data/folio/packages/folio-ui-framework/vitest.config.ts`
- Create: `/mnt/data/folio/packages/folio-ui-framework/tests/setup.ts`
- Create: `/mnt/data/folio/packages/folio-ui-framework/src/utils/contrast.ts`
- Create: `/mnt/data/folio/packages/folio-ui-framework/src/styles/tokens.css`
- Test: `/mnt/data/folio/packages/folio-ui-framework/src/utils/contrast.test.ts`
- Test: `/mnt/data/folio/packages/folio-ui-framework/tests/tokens-contrast.test.ts`

**Interfaces:**
- Produces: workspace scripts `npm test -w folio-ui-framework`, `npm run typecheck -w folio-ui-framework`.
- Produces: `hexToRgb(hex: string): [number, number, number]`, `relativeLuminance(hex: string): number`, `contrastRatio(fgHex: string, bgHex: string): number` in `src/utils/contrast.ts`.
- Produces: `src/styles/tokens.css` with all Design.md tokens and 7 theme blocks.

- [ ] **Step 1: Initialize repo baseline if needed and scaffold workspace files**

If `/mnt/data/folio` is not a git repo yet, run `git init -b main` and commit the existing design docs and OpenCode config first (by explicit paths).

Create `/mnt/data/folio/package.json`:

```json
{
  "name": "folio-ui-framework-workspace",
  "private": true,
  "type": "module",
  "workspaces": ["packages/*", "apps/*"],
  "scripts": {
    "test": "npm run test -w folio-ui-framework",
    "typecheck": "npm run typecheck -w folio-ui-framework"
  }
}
```

Create `/mnt/data/folio/.gitignore` with `node_modules/`, `dist/`, `coverage/`, `.DS_Store`, `*.swp`.

Create `/mnt/data/folio/tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true
  }
}
```

Create `/mnt/data/folio/packages/folio-ui-framework/package.json`:

```json
{
  "name": "folio-ui-framework",
  "version": "0.1.0",
  "type": "module",
  "sideEffects": ["*.css"],
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "files": ["dist"],
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./styles.css": "./dist/styles.css",
    "./tokens.css": "./dist/tokens.css",
    "./base.css": "./dist/base.css"
  },
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit -p tsconfig.json"
  },
  "peerDependencies": {
    "react": ">=18.3.0 <20",
    "react-dom": ">=18.3.0 <20"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "6.9.1",
    "@testing-library/react": "^16.3.3",
    "@testing-library/user-event": "^14.6.15",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^5.2.0",
    "jsdom": "^26.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "typescript": "^5.7.0",
    "vite": "^7.3.8",
    "vitest": "^4.1.12"
  }
}
```

Create `/mnt/data/folio/packages/folio-ui-framework/tsconfig.json` extending `../../tsconfig.base.json` with `"include": ["src", "tests", "vitest.config.ts"]` and `"types": ["vitest/globals", "@testing-library/jest-dom"]`.

Create `vitest.config.ts` using `defineConfig` from `vitest/config`, plugin `react()` from `@vitejs/plugin-react`, `test: { environment: 'jsdom', globals: true, setupFiles: ['./tests/setup.ts'] }`.

Create `tests/setup.ts` containing `import '@testing-library/jest-dom/vitest'`.

Run: `npm install` from `/mnt/data/folio`. Expected: dependencies install, `package-lock.json` created.

- [ ] **Step 2: Write failing contrast math test**

Create `src/utils/contrast.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { contrastRatio, hexToRgb, relativeLuminance } from './contrast'

describe('contrast math', () => {
  it('converts 6-digit hex to RGB', () => {
    expect(hexToRgb('#6C50F6')).toEqual([108, 80, 246])
  })
  it('computes black/white contrast as 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    expect(relativeLuminance('#FFFFFF')).toBe(1)
  })
  it('computes identical colours as 1', () => {
    expect(contrastRatio('#E8E6EF', '#E8E6EF')).toBe(1)
  })
  it('throws on invalid hex', () => {
    expect(() => hexToRgb('#GGG')).toThrow()
  })
})
```

Run: `npm test -w folio-ui-framework -- src/utils/contrast.test.ts`
Expected: FAIL — `./contrast` module missing.

- [ ] **Step 3: Implement `src/utils/contrast.ts`**

Implement `hexToRgb(hex)` validating `/^#[0-9a-fA-F]{6}$/` after trimming and throwing `Error('Invalid hex color: ...')` otherwise; `relativeLuminance(hex)` with sRGB threshold `0.03928` and coefficients `0.2126/0.7152/0.0722`; `contrastRatio(fgHex, bgHex)` returning `(lighter + 0.05) / (darker + 0.05)`.

- [ ] **Step 4: Run contrast test to verify pass**

Run: `npm test -w folio-ui-framework -- src/utils/contrast.test.ts`
Expected: PASS.

- [ ] **Step 5: Write failing tokens contrast test**

Create `tests/tokens-contrast.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../src/utils/contrast'

const THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
]
const TEXT_PAIRS = [
  ['ink', 'paper'], ['ink-2', 'paper'], ['ink-3', 'paper'],
  ['ink-3', 'paper-raised'], ['white', 'band'], ['violet-ink', 'paper'],
  ['vermilion-ink', 'paper'], ['on-violet', 'violet'],
  ['on-vermilion', 'vermilion'], ['on-magenta', 'magenta'],
  ['vermilion-ink', 'paper-raised'], ['ink', 'paper-raised'],
  ['ink-2', 'paper-raised'], ['ink', 'violet-100'], ['ink', 'violet-200'],
  ['ink', 'violet-300'], ['ink', 'violet-400'], ['ink', 'neutral-data'],
  ['white', 'violet-500'], ['white', 'violet-600'],
]
const GRAPHIC_PAIRS = [['violet', 'paper'], ['vermilion', 'paper'], ['magenta', 'paper']]

function parseThemeTokens(cssText: string) {
  const themes: Record<string, Record<string, string>> = {}
  const blockRe = /([^{}]+)\{([^{}]+)\}/g
  let match
  while ((match = blockRe.exec(cssText)) !== null) {
    const themeMatch = match[1].match(/\[data-theme="([^"]+)"\]/)
    if (!themeMatch) continue
    const id = themeMatch[1]
    themes[id] = themes[id] ?? {}
    const propRe = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi
    let prop
    while ((prop = propRe.exec(match[2])) !== null) themes[id][prop[1]] = prop[2].trim()
  }
  return themes
}

const cssText = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf-8')
const parsed = parseThemeTokens(cssText)

describe('tokens.css', () => {
  it('defines all 7 themes and exact key anchors', () => {
    for (const id of THEME_IDS) expect(parsed[id], `missing ${id}`).toBeDefined()
    expect(parsed['lavender-press']['paper']).toBe('#E8E6EF')
    expect(parsed['lavender-press']['band']).toBe('#6C50F6')
    expect(parsed['night-edition']['paper']).toBe('#121318')
    expect(parsed['night-edition']['band']).toBe('#F2B84B')
    expect(parsed['riso-pastel']['paper']).toBe('#F7F2E8')
    expect(parsed['riso-pastel']['band']).toBe('#D6246E')
  })
  it('defines root typography, spacing, and motion tokens', () => {
    for (const token of ['--font-sans', '--font-mono', '--t-display', '--t-kpi', '--s-8', '--ease-out', '--d-3', '--gutter', '--outer-margin', '--container-max']) {
      expect(cssText).toContain(token)
    }
  })
  for (const themeId of THEME_IDS) {
    it(`passes WCAG thresholds for ${themeId}`, () => {
      const tokens = parsed[themeId]
      for (const [fg, bg] of TEXT_PAIRS) {
        expect(contrastRatio(tokens[fg], tokens[bg]), `${themeId} ${fg}/${bg}`).toBeGreaterThanOrEqual(4.5)
      }
      for (const [fg, bg] of GRAPHIC_PAIRS) {
        expect(contrastRatio(tokens[fg], tokens[bg]), `${themeId} ${fg}/${bg}`).toBeGreaterThanOrEqual(3.0)
      }
    })
  }
})
```

Run: `npm test -w folio-ui-framework -- tests/tokens-contrast.test.ts`
Expected: FAIL — `src/styles/tokens.css` missing.

- [ ] **Step 6: Create `src/styles/tokens.css` from Design.md**

Copy all 7 theme blocks and the derived root tokens (`--band-hairline`, `--band-rule`, `--band-progress`, `--grid-line`, `--scrim`, `color-scheme`) verbatim from `Design.md` Section 2 (lines 39–152), including the `night-edition` scrim override. Add root non-color tokens from Design.md:
- `--font-sans: "Geist", "Inter", "Helvetica Neue", Arial, system-ui, sans-serif;`
- `--font-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;`
- Type scale `--t-numeral`, `--t-display`, `--t-h2`, `--t-kpi`, `--t-h3`, `--t-lede`, `--t-body: 15px`, `--t-label: 13px`, `--t-micro: 11px` with the exact clamp values from Design.md Section 3.
- Spacing `--s-1` through `--s-10` from Section 4.
- Layout tokens `--gutter: 24px; --outer-margin: clamp(20px, 4vw, 64px); --container-max: 1440px;`
- Easing/duration tokens from Section 6 (`--ease-out`, `--ease-in-out`, `--ease-std`, `--d-1`..`--d-5`).
- Media rules: `@media (min-width: 1280px) { :root { --t-body: 16px; } }`, `@media (max-width: 767px) { :root { --gutter: 16px; } }`, `@media (max-width: 479px) { :root { --t-display: 34px; --t-h2: 26px; --t-kpi: 34px; } }`.

Do not alter any hex value.

- [ ] **Step 7: Run tests and typecheck**

Run: `npm test -w folio-ui-framework -- src/utils/contrast.test.ts tests/tokens-contrast.test.ts`
Expected: PASS.
Run: `npm run typecheck -w folio-ui-framework`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add -- package.json .gitignore tsconfig.base.json package-lock.json packages/folio-ui-framework/package.json packages/folio-ui-framework/tsconfig.json packages/folio-ui-framework/vitest.config.ts packages/folio-ui-framework/tests/setup.ts packages/folio-ui-framework/tests/tokens-contrast.test.ts packages/folio-ui-framework/src/utils/contrast.ts packages/folio-ui-framework/src/utils/contrast.test.ts packages/folio-ui-framework/src/styles/tokens.css
git commit -m "chore(foundation): scaffold workspace, contrast math, and Folio tokens"
```

---

### Task 2: Theme Registry, `applyTheme`, and Zero-FOUC Script

**Files:**
- Create: `packages/folio-ui-framework/src/theme/themes.ts`
- Create: `packages/folio-ui-framework/src/theme/theme.ts`
- Create: `packages/folio-ui-framework/src/theme/init.ts`
- Test: `packages/folio-ui-framework/src/theme/themes.test.ts`
- Test: `packages/folio-ui-framework/src/theme/theme.test.ts`
- Test: `packages/folio-ui-framework/src/theme/init.test.ts`

**Interfaces:**
- Produces: `FOLIO_THEME_IDS`, `FolioThemeId`, `FolioTheme`, `FOLIO_THEMES`, `FOLIO_THEME_STORAGE_KEY = 'folio-theme'`, `DEFAULT_FOLIO_THEME = 'lavender-press'`, `DARK_FOLIO_THEME = 'night-edition'`, `isFolioThemeId(value: unknown): value is FolioThemeId`.
- Produces: `resolveInitialTheme(saved?: string | null, prefersDark?: boolean): FolioThemeId`, `applyTheme(themeId: string, options?: { animate?: boolean; persist?: boolean; storageKey?: string }): FolioThemeId`.
- Produces: `getThemeInitScript(options?: { storageKey?: string }): string`.

- [ ] **Step 1: Write failing themes registry test**

Create `src/theme/themes.test.ts` asserting:
- `FOLIO_THEMES.map(t => t.id)` equals the exact 7 ids in Design.md order.
- Every theme has non-empty `label` and `note`, boolean `dark` true only for `night-edition`, 5 valid `#RRGGBB` swatches.
- Metadata matches Design.md: `lavender-press` label `Lavender Press`, note `Violet masthead, lilac stock, vermilion signal`, swatches `['#E8E6EF', '#6C50F6', '#7C63FF', '#E2492C', '#C04BD9']`; `riso-pastel` label `Riso Pastel`, dark false.
- `FOLIO_THEME_STORAGE_KEY === 'folio-theme'`; `isFolioThemeId('newsprint')` true; `isFolioThemeId('solarized')` false; `isFolioThemeId(null)` false.

Run: `npm test -w folio-ui-framework -- src/theme/themes.test.ts` → FAIL module missing.

- [ ] **Step 2: Implement `src/theme/themes.ts`**

Define the constant ids as `as const`; derive `FolioThemeId`; export metadata for all 7 themes (labels/notes/swatches from `keymanager/ui/src/theme.js` reference in the gateway repo, values listed in Design.md theme comments); implement `isFolioThemeId` with a `Set` lookup.

Run test → PASS.

- [ ] **Step 3: Write failing theme runtime test**

Create `src/theme/theme.test.ts`. Use `beforeEach` to clear `localStorage`, delete `document.documentElement.dataset.theme`, remove `meta[name="theme-color"]` and `.theme-fading`, and restore mocks. Tests:

```ts
it('resolves valid saved theme over dark preference', () => {
  expect(resolveInitialTheme('forest-ochre', true)).toBe('forest-ochre')
})
it('falls back to night-edition for dark preference and invalid saved values', () => {
  expect(resolveInitialTheme('nope', true)).toBe('night-edition')
  expect(resolveInitialTheme(null, true)).toBe('night-edition')
})
it('falls back to lavender-press by default', () => {
  expect(resolveInitialTheme('nope', false)).toBe('lavender-press')
  expect(resolveInitialTheme(undefined, false)).toBe('lavender-press')
})
it('applies and persists a valid theme, updates meta, and dispatches event', () => {
  const listener = vi.fn()
  document.addEventListener('folio:themechange', listener)
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({ getPropertyValue: () => ' #6C50F6 ' } as CSSStyleDeclaration)
  expect(applyTheme('newsprint')).toBe('newsprint')
  expect(document.documentElement.dataset.theme).toBe('newsprint')
  expect(localStorage.getItem('folio-theme')).toBe('newsprint')
  expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#6C50F6')
  expect(listener).toHaveBeenCalledTimes(1)
  expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ theme: 'newsprint' })
})
it('falls back to lavender-press for invalid theme ids', () => {
  expect(applyTheme('bogus')).toBe('lavender-press')
  expect(document.documentElement.dataset.theme).toBe('lavender-press')
})
it('ignores storage failures and respects persist: false / custom storageKey', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
  expect(applyTheme('gazette-mono')).toBe('gazette-mono')
  vi.restoreAllMocks()
  applyTheme('swiss-poster', { persist: false })
  expect(localStorage.getItem('folio-theme')).toBeNull()
  applyTheme('forest-ochre', { storageKey: 'custom-theme' })
  expect(localStorage.getItem('custom-theme')).toBe('forest-ochre')
})
it('commits immediately under reduced motion and never leaves theme-fading', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('prefers-reduced-motion'), addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  applyTheme('night-edition', { animate: true })
  expect(document.documentElement.dataset.theme).toBe('night-edition')
  expect(document.documentElement.classList.contains('theme-fading')).toBe(false)
})
it('uses View Transitions when available for animated switches', () => {
  const startViewTransition = vi.fn((cb: () => void) => cb())
  ;(document as unknown as { startViewTransition?: typeof startViewTransition }).startViewTransition = startViewTransition
  applyTheme('riso-pastel', { animate: true })
  expect(startViewTransition).toHaveBeenCalledTimes(1)
  expect(document.documentElement.dataset.theme).toBe('riso-pastel')
})
it('adds and removes theme-fading after 400ms when animating without View Transitions', () => {
  vi.useFakeTimers()
  applyTheme('newsprint', { animate: true })
  expect(document.documentElement.classList.contains('theme-fading')).toBe(true)
  vi.advanceTimersByTime(400)
  expect(document.documentElement.classList.contains('theme-fading')).toBe(false)
  vi.useRealTimers()
})
```

Also stub `matchMedia` default (no reduced motion, no dark) in `beforeEach` so `applyTheme` works under jsdom. `startViewTransition` assignment must be cleaned up.

Run test → FAIL module missing.

- [ ] **Step 4: Implement `src/theme/theme.ts`**

- `resolveInitialTheme(saved, prefersDark=false)`: return saved if `isFolioThemeId(saved)`, else `prefersDark ? DARK_FOLIO_THEME : DEFAULT_FOLIO_THEME`.
- `applyTheme(themeId, { animate = false, persist = true, storageKey = FOLIO_THEME_STORAGE_KEY } = {})`: normalize invalid id to `DEFAULT_FOLIO_THEME`; write localStorage only when `persist` and inside try/catch; commit sets `document.documentElement.dataset.theme = next`, updates/creates `<meta name="theme-color">` only when computed `--band` is non-empty (trimmed), dispatches `new CustomEvent('folio:themechange', { detail: { theme: next } })` on `document`.
- Animation: if `!animate` or `prefersReducedMotion()` (guard `window.matchMedia`), commit synchronously and clear any pending fade timer/class; else use `document.startViewTransition` if function (commit inside callback), else add `theme-fading` class, commit, and set a module-level 400ms timer removing `theme-fading` (clear previous timer first). Return `next`.

Run test → PASS.

- [ ] **Step 5: Write failing zero-FOUC script test**

Create `src/theme/init.test.ts`:
- Default `getThemeInitScript()` contains all 7 ids, `'folio-theme'`, `'prefers-color-scheme: dark'`, `'night-edition'`, `'lavender-press'`, and `dataset.theme`.
- Eval the returned script with `new Function(script)()` under jsdom:
  - no saved value + dark matchMedia mock → `document.documentElement.dataset.theme === 'night-edition'`.
  - valid saved `'forest-ochre'` + dark true → `'forest-ochre'`.
  - invalid saved `'bogus'` → `'lavender-press'` (light) or `'night-edition'` (dark).
  - throwing `localStorage.getItem` does not throw out of the script and still sets a valid theme.
- Injection safety: `const script = getThemeInitScript({ storageKey: 'x"</script><script>alert(1)</script>' })`; expect `script` does not contain `</script>`, contains escaped `\\u003c/script>`, and evaluating it still works. Reset `document.documentElement.dataset.theme` and `matchMedia` between tests.

Run test → FAIL module missing.

- [ ] **Step 6: Implement `src/theme/init.ts`**

Escape interpolated values with `JSON.stringify(value).replace(/</g, '\\u003c')`. Build an IIFE that: defines allowed ids array, reads storage key in try/catch, picks saved if allowlisted else checks `window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night-edition' : 'lavender-press'`, then sets `document.documentElement.dataset.theme = t`. Return the script string (no surrounding `<script>` tags).

Run tests → PASS.

- [ ] **Step 7: Commit**

```bash
git add -- packages/folio-ui-framework/src/theme/themes.ts packages/folio-ui-framework/src/theme/theme.ts packages/folio-ui-framework/src/theme/init.ts packages/folio-ui-framework/src/theme/themes.test.ts packages/folio-ui-framework/src/theme/theme.test.ts packages/folio-ui-framework/src/theme/init.test.ts
git commit -m "feat(theme): add Folio theme registry, runtime, and zero-FOUC script"
```

---

### Task 3: `ThemeProvider` and `useTheme`

**Files:**
- Create: `packages/folio-ui-framework/src/theme/ThemeProvider.tsx`
- Create: `packages/folio-ui-framework/src/theme/useTheme.ts`
- Test: `packages/folio-ui-framework/src/theme/ThemeProvider.test.tsx`

**Interfaces:**
- Consumes: `FOLIO_THEMES`, `FolioThemeId`, `resolveInitialTheme`, `applyTheme`, `FOLIO_THEME_STORAGE_KEY`.
- Produces: `ThemeProvider({ defaultTheme?, storageKey?, persist?, children })` and `useTheme(): { theme: FolioThemeId; setTheme(theme: FolioThemeId): void; themes: readonly FolioTheme[] }`.

- [ ] **Step 1: Write failing provider test**

Create test consumer `Probe` showing `theme`, `themes.length`, and a button calling `setTheme('forest-ochre')`. Tests:
- Renders default `lavender-press` with 7 themes; applies `data-theme="lavender-press"` on mount.
- Uses valid saved localStorage value (default or custom `storageKey`) over `defaultTheme`; applies it on mount.
- `defaultTheme="newsprint"` with empty storage initializes to `newsprint`; `defaultTheme` invalid falls back safely.
- With empty storage, `matchMedia('(prefers-color-scheme: dark)')` matching → initializes `night-edition`.
- Clicking switch calls `setTheme`: updates `data-theme`, context text, persists to `folio-theme`, dispatches theme with animation path (mock no `startViewTransition`, not reduced motion; don't assert fade class unless needed).
- Invalid `setTheme('bogus' as FolioThemeId)` leaves theme unchanged and does not persist bogus. Assert via `act(() => result.current.setTheme(...))` using `renderHook`.
- `persist={false}` does not write storage; custom `storageKey="app-theme"` writes there.
- `useTheme()` outside provider throws `'useTheme must be used within ThemeProvider'`.

Run: `npm test -w folio-ui-framework -- src/theme/ThemeProvider.test.tsx` → FAIL module missing.

- [ ] **Step 2: Implement context, `ThemeProvider.tsx`, `useTheme.ts`**

Use a React context with `null` default. Initial state via lazy initializer: read storage only if `persist !== false` (try/catch); call `resolveInitialTheme(saved ?? defaultTheme, prefersDark())` where `prefersDark` guards `window.matchMedia`. Effect on mount calls `applyTheme(theme, { animate: false, persist, storageKey })` (dependency array on mount only; eslint not configured). `setTheme(next)` ignores invalid ids, calls `applyTheme(next, { animate: true, persist, storageKey })`, then `setState(next)`. `themes` is `FOLIO_THEMES`. `useTheme` throws the exact error message outside provider.

Run test → PASS.

- [ ] **Step 3: Commit**

```bash
git add -- packages/folio-ui-framework/src/theme/ThemeProvider.tsx packages/folio-ui-framework/src/theme/useTheme.ts packages/folio-ui-framework/src/theme/ThemeProvider.test.tsx
git commit -m "feat(theme): add ThemeProvider and useTheme"
```

---

### Task 4: Layout Primitives, `cx`, and Styles

**Files:**
- Create: `packages/folio-ui-framework/src/utils/cx.ts`
- Create: `packages/folio-ui-framework/src/utils/cx.test.ts`
- Create: `packages/folio-ui-framework/src/components/Layout/Layout.tsx`
- Create: `packages/folio-ui-framework/src/components/Layout/Layout.test.tsx`
- Create: `packages/folio-ui-framework/src/styles/components.css`
- Create: `packages/folio-ui-framework/src/styles/base.css`
- Test: `packages/folio-ui-framework/tests/styles.test.ts`

**Interfaces:**
- Produces `cx(...parts: Array<string | false | null | undefined>): string`.
- Produces `Spread`, `Page`, `BodyColumns`, `Rule` with forwarding refs:
  - `SpreadProps extends HTMLAttributes<HTMLElement> { spined?: boolean }` → renders `<section>` with `.folio-spread` (+ `.folio-spread--spined`), containing `.folio-spread-container > .folio-spread-grid` wrapping children.
  - `PageProps extends HTMLAttributes<HTMLDivElement> { side: 'left' | 'right'; headlineFirst?: boolean }` → `.folio-page .folio-page--{side}` (+ `.folio-page--headline-first`).
  - `BodyColumns` → `<div className="folio-body-cols">`.
  - `RuleProps extends HTMLAttributes<HTMLHRElement> { variant?: 'strong' | 'light' }` (default `strong`) → `<hr>` with `.folio-rule .folio-rule--{variant}`.

- [ ] **Step 1: Write failing cx and Layout tests**

`cx.test.ts`: joins truthy strings with single spaces; filters `false`, `null`, `undefined`, `''`.

`Layout.test.tsx`:
- `Spread`: renders `<section class="folio-spread">` with container/grid wrappers; `spined` adds `folio-spread--spined`; extra `className`/`id`/`aria-label` pass through; `ref` resolves to the `<section>`.
- `Page side="left"` → classes include `folio-page`, `folio-page--left`; `side="right" headlineFirst` adds `folio-page--right` and `folio-page--headline-first`; forwards ref.
- `BodyColumns` renders `.folio-body-cols` and forwards `className`; `Rule` default renders `<hr class="folio-rule folio-rule--strong">`; `variant="light"` renders `folio-rule--light`; forwards ref.

`tests/styles.test.ts` reads `src/styles/components.css` and `src/styles/base.css`:
- components.css defines `.folio-spread`, `.folio-spread--spined`, `.folio-page--left`, `.folio-page--right`, `.folio-page--headline-first`, `.folio-body-cols`, `.folio-rule--strong`, `.folio-rule--light`; contains no `box-shadow`; no `border-radius` except none allowed in these rules.
- base.css contains `:focus-visible`, `prefers-reduced-motion`, `var(--paper)`, `var(--ink)`, `var(--font-sans)`, and `transition-duration: 120ms` inside reduced-motion rule.

Run: `npm test -w folio-ui-framework -- src/utils/cx.test.ts src/components/Layout/Layout.test.tsx tests/styles.test.ts` → FAIL files missing.

- [ ] **Step 2: Implement `cx.ts` and `Layout.tsx`**

Use `forwardRef` for all four components; set `displayName` (`'FolioSpread'`, etc.). Keep props spread order so callers can pass `role`, `id`, `aria-*`; ensure internal `className` merges with caller `className`.

- [ ] **Step 3: Implement `components.css` and `base.css`**

`components.css` rules using Design.md tokens:
- `.folio-spread { min-height: 100svh; padding: var(--s-8) 0 var(--s-7); border-bottom: 1px solid var(--rule); box-sizing: border-box; }`
- `.folio-spread-container { max-width: var(--container-max); margin: 0 auto; padding: 0 var(--outer-margin); }`
- `.folio-spread-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gutter); align-items: start; }`
- At `>= 1024px`, `.folio-spread--spined .folio-spread-grid { position: relative; }` with `::before` vertical `1px solid var(--rule)` at `left: 50%` top/bottom 0. `.folio-page { grid-column: 1 / -1; min-width: 0; }`; left/right span `1 / 7` and `7 / 13` with `padding-right/left: var(--s-3)`; `@media (max-width: 1023px)` both span `1 / -1` and `.folio-page--headline-first { order: -1; }`.
- `.folio-body-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--gutter); }` collapsing to `1fr` at `<= 767px`.
- `.folio-rule { border: 0; border-top: 1px solid var(--ink); margin: var(--s-5) 0; }`; `.folio-rule--strong` uses `var(--ink)`; `.folio-rule--light` uses `var(--rule)` and margin `var(--s-4) 0`.

`base.css` opt-in global rules: `body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: var(--t-body); line-height: 1.55; }`, `:focus-visible { outline: 2px solid var(--violet-ink); outline-offset: 2px; }`, and `@media (prefers-reduced-motion: reduce)` disables smooth scrolling and clamps `transition-duration` / `animation-duration` to `120ms !important`. No hex colors.

Run tests → PASS.

- [ ] **Step 4: Commit**

```bash
git add -- packages/folio-ui-framework/src/utils/cx.ts packages/folio-ui-framework/src/utils/cx.test.ts packages/folio-ui-framework/src/components/Layout/Layout.tsx packages/folio-ui-framework/src/components/Layout/Layout.test.tsx packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/src/styles/base.css packages/folio-ui-framework/tests/styles.test.ts
git commit -m "feat(layout): add Folio layout primitives, cx helper, and base styles"
```

---

### Task 5: Hooks (`useReveal`, `useCountUp`, `useScrollProgress`) and Public Exports

**Files:**
- Create: `packages/folio-ui-framework/src/hooks/useReveal.ts`
- Create: `packages/folio-ui-framework/src/hooks/useCountUp.ts`
- Create: `packages/folio-ui-framework/src/hooks/useScrollProgress.ts`
- Test: `packages/folio-ui-framework/src/hooks/useReveal.test.tsx`
- Test: `packages/folio-ui-framework/src/hooks/useCountUp.test.tsx`
- Test: `packages/folio-ui-framework/src/hooks/useScrollProgress.test.tsx`
- Create: `packages/folio-ui-framework/src/index.ts`
- Test: `packages/folio-ui-framework/tests/exports.test.ts`

**Interfaces:**
- Produces `useReveal<T extends HTMLElement = HTMLElement>(options?: { threshold?: number; rootMargin?: string; once?: boolean; disabled?: boolean }): { ref: RefObject<T>; revealed: boolean }` — defaults `threshold: 0.2`, `rootMargin: '0px 0px -10% 0px'`, `once: true`.
- Produces `useCountUp(target: number, options?: { duration?: number; enabled?: boolean }): number` — default `duration: 900`, `enabled: true`.
- Produces `useScrollProgress(): number` — returns `0..1` document scroll progress.
- Produces `src/index.ts` public exports: all theme exports (`themes`, `theme`, `init`, `ThemeProvider`, `useTheme`), layout components, hooks, `cx`, contrast utilities.

- [ ] **Step 1: Write failing `useReveal` test**

Mock `IntersectionObserver` class capturing constructor options and callback, with `observe`, `unobserve`, `disconnect` spies. Tests:
- Renders a component using `useReveal<HTMLDivElement>()`; expects constructor options `{ threshold: 0.2, rootMargin: '0px 0px -10% 0px' }`; `revealed` false initially; element has no `is-in`.
- Invoke observer callback with `[{ isIntersecting: true }]`; expect `is-in` class added and `revealed` true; with `once: true`, `disconnect` called.
- Unmount before intersection calls `disconnect`.
- Missing `IntersectionObserver` (`vi.stubGlobal('IntersectionObserver', undefined)`) or reduced-motion `matchMedia` true → `revealed` true on first render and `is-in` applied after effect, no error.

Run → FAIL module missing.

- [ ] **Step 2: Implement `useReveal.ts`**

Effect attaches observer to `ref.current`; on intersect sets state true and adds `is-in` to element; if `once` disconnects; cleanup disconnects observer; reduced motion/no IO sets revealed true and adds `is-in` in effect (try/catch if ref missing). Keep latest options via effect dependencies.

Run test → PASS.

- [ ] **Step 3: Write failing `useCountUp` test**

Mock `requestAnimationFrame`/`cancelAnimationFrame` with a manual queue and a controllable clock (`performance.now` spy). Tests:
- With `enabled: true` (no reduced motion), starts at `0`, after advancing to 50% returns >0 and < target, at duration returns `target` exactly.
- Reduced motion (`matchMedia` matches reduce) returns `target` on first render.
- `enabled: false` returns `target`.
- Unmount cancels pending frame.
- Changing target restarts from 0 and ends at new target.

Run → FAIL module missing.

- [ ] **Step 4: Implement `useCountUp.ts`**

Cubic ease-out `eased = 1 - Math.pow(1 - t, 3)`; use `requestAnimationFrame` timestamps; guard reduced motion via `window.matchMedia`; state initial `shouldAnimate ? 0 : target`; restart when target/duration/enabled changes; cancel frame on cleanup. Factor a shared `prefersReducedMotion()` helper in `src/theme/theme.ts` or local guard (declare local to avoid exporting extra API).

Run test → PASS.

- [ ] **Step 5: Write failing `useScrollProgress` test**

Define `document.documentElement.scrollHeight`, `window.innerHeight`, and `window.scrollY` via `Object.defineProperty` (configurable true). Spy `window.addEventListener`/`removeEventListener`. Mock rAF queue. Render two components using `useScrollProgress()`. Tests:
- With `scrollHeight=2000`, `innerHeight=500`, initial scrollY `0` → both `0`.
- `addEventListener` called once with `'scroll'` and once with `'resize'` across both consumers (shared store).
- Set scrollY `750`, dispatch scroll event, flush rAF → both render `0.5`.
- Zero-height document (`scrollHeight === innerHeight`) with scrollY 0 → `0`.
- Unmount both consumers → `removeEventListener` called and pending rAF cancelled; no errors.

Run → FAIL module missing.

- [ ] **Step 6: Implement `useScrollProgress.ts`**

Use React 18 `useSyncExternalStore`. Module-level subscriber set, current snapshot, shared listener (`scroll` passive + `resize`), one rAF-throttle for notifications; compute `max = document.documentElement.scrollHeight - window.innerHeight; max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max))`; clamp; add listeners on first subscriber, remove + cancel on last unsubscribe; `getServerSnapshot` returns `0`. Avoid unbounded allocations; snapshots compared with `Object.is`.

Run test → PASS.

- [ ] **Step 7: Write failing exports test**

`tests/exports.test.ts` imports `* as folio from '../src/index'` and expects these named exports to exist: `FOLIO_THEMES`, `FOLIO_THEME_IDS`, `FOLIO_THEME_STORAGE_KEY`, `resolveInitialTheme`, `applyTheme`, `getThemeInitScript`, `ThemeProvider`, `useTheme`, `Spread`, `Page`, `BodyColumns`, `Rule`, `useReveal`, `useCountUp`, `useScrollProgress`, `cx`, `contrastRatio`. Also expect `folio.FOLIO_THEMES` length 7.

Run → FAIL (exports missing).

- [ ] **Step 8: Implement `src/index.ts` and verify all**

Re-export the public symbols from their modules (use explicit named exports for types and values; `export type { ... }` for type-only exports under isolatedModules). Run:
- `npm test -w folio-ui-framework` → all tests PASS.
- `npm run typecheck -w folio-ui-framework` → PASS.

- [ ] **Step 9: Commit**

```bash
git add -- packages/folio-ui-framework/src/hooks/useReveal.ts packages/folio-ui-framework/src/hooks/useCountUp.ts packages/folio-ui-framework/src/hooks/useScrollProgress.ts packages/folio-ui-framework/src/hooks/useReveal.test.tsx packages/folio-ui-framework/src/hooks/useCountUp.test.tsx packages/folio-ui-framework/src/hooks/useScrollProgress.test.tsx packages/folio-ui-framework/src/index.ts packages/folio-ui-framework/tests/exports.test.ts
git commit -m "feat(hooks): add reveal, count-up, scroll progress hooks and public exports"
```

---

## Self-Review

- **Spec coverage (Milestone 1):** workspace + strict TS/Vitest (Task 1), tokens.css + contrast matrix (Task 1), theme registry/runtime/zero-FOUC/meta/event (Task 2), ThemeProvider/useTheme (Task 3), layout primitives + base.css (Task 4), reveal/count-up/scroll hooks + public exports (Task 5). Build/exports verification and remaining components belong to later plans.
- **Step scan:** every step has exact files, signatures, and checkable test assertions; no TBD steps.
- **Type consistency:** `FolioThemeId` is referenced across Tasks 2–3; `ApplyThemeOptions` fields match tests; hook signatures match exports test and Task 5 tests.
- **Review Focus:** each of the 5 lines has an owning test in Task 2 or Task 5.
- **Proportion:** plan contains signatures and test assertions, not full implementation bodies; tasks produce working, testable slices.
