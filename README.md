# Folio UI Framework

An editorial data & dashboard React component framework built on the Folio
design system. It ships 7 WCAG 2.2 AA themes, sharp `0px` corners,
`1px` hairlines (no shadows or glass), accessible SVG chart archetypes, and a
zero-FOUC runtime theme switcher. The package is ESM-only, has no runtime
dependencies, and uses React/ReactDOM as peers.

## Requirements

- React and ReactDOM `>=18.3.0 <20`
- Vite (ESM)

Contributing from this repository requires Node.js `>=20.19.0` (tested on
Node 24; see `.nvmrc` and [`CONTRIBUTING.md`](./CONTRIBUTING.md)).

## Install

```bash
npm install @goodmeow-prj/folio-ui-prj
```

### Local or landing-style consumption

The project is licensed `GPL-3.0-only`; consuming apps must comply with that
license (see [`LICENSE`](./LICENSE)). To consume an unpublished local build
from a sibling app or landing page, build and pack (or install the package
directory) first:

```bash
npm run build
npm pack -w @goodmeow-prj/folio-ui-prj
# In the consuming app:
npm install ../folio/goodmeow-prj-folio-ui-prj-<version>.tgz
# Or link the built workspace package directly:
npm install file:../folio/packages/ui
```

Keep the consuming app's React and ReactDOM within the peer range
`>=18.3.0 <20`, and rebuild/re-pack after library source changes.

## Quickstart

```tsx
import { Button, Page, Spread, ThemeProvider } from '@goodmeow-prj/folio-ui-prj'
import '@goodmeow-prj/folio-ui-prj/styles.css'
// Optional: opt-in global page typography, focus ring, and reduced-motion rules
import '@goodmeow-prj/folio-ui-prj/base.css'

export function App() {
  return (
    <ThemeProvider>
      <Spread spined>
        <Page side="left">
          <Button variant="solid">Read the edition</Button>
        </Page>
      </Spread>
    </ThemeProvider>
  )
}
```

CSS exports:

- `@goodmeow-prj/folio-ui-prj/styles.css` — tokens, component styles, and chart styles
  (`.folio-` scoped; never restyles global `body` or headings)
- `@goodmeow-prj/folio-ui-prj/tokens.css` — design tokens and themes only
- `@goodmeow-prj/folio-ui-prj/base.css` — opt-in global page typography, focus ring,
  and reduced-motion rules

### Zero-FOUC theme initialization

`ThemeProvider` applies the active theme after mount. To set `data-theme`
before first paint, inject `getThemeInitScript()` into `<head>` at build time
with a Vite plugin:

```ts
// vite.config.ts
import react from '@vitejs/plugin-react'
import { getThemeInitScript } from '@goodmeow-prj/folio-ui-prj'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'folio-theme-init',
      transformIndexHtml() {
        return [
          {
            tag: 'script',
            children: getThemeInitScript(),
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  ],
})
```

Pass `defaultTheme` to match `ThemeProvider`'s `defaultTheme` (for example
`getThemeInitScript({ defaultTheme: 'newsprint' })`); `storageKey` can also be
customized.

The generated inline script allowlists the 7 theme ids, reads the configured
`localStorage` key inside a `try/catch`, and resolves a valid saved theme first.
With no saved choice it prefers `prefers-color-scheme: dark` →
`night-edition`, otherwise the configured `defaultTheme` (`lavender-press` when
omitted or invalid). `ThemeProvider` applies the resolved initial theme to the
DOM with `persist: false`: implicit OS/default fallbacks are not written to
storage on mount, saved values are not rewritten, and `localStorage` is only
updated when the user calls `setTheme()` (honoring the `persist` prop) or code
calls `applyTheme()` with persistence enabled. Calling `applyTheme()` directly
still syncs mounted providers, `useTheme()`, and `ThemePanel` via the
`folio:themechange` event.

## Themes

Seven built-in themes (`FOLIO_THEMES`), persisted under `localStorage['folio-theme']`:

| Id | Label | Notes |
| --- | --- | --- |
| `lavender-press` | Lavender Press | Default light theme |
| `newsprint` | Newsprint | Warm stock, black masthead, cobalt & brick inks |
| `night-edition` | Night Edition | Dark theme and `prefers-color-scheme: dark` fallback |
| `gazette-mono` | Gazette Mono | High-contrast monochrome |
| `swiss-poster` | Swiss Poster | International Style red & black with cobalt |
| `forest-ochre` | Forest & Ochre | Field-guide greens, ochre & rust on oat paper |
| `riso-pastel` | Riso Pastel | Fluoro pink & medium blue on cream |

Use `ThemeProvider` with `useTheme()` (`{ theme, setTheme, themes }`), render
`ThemePanel` for the built-in 7-theme switcher, or call `applyTheme()` directly.
`ThemeProvider` persists only explicit `setTheme()` changes and stays in sync
with external `applyTheme()` calls.

## Integration

### Tailwind CSS v4 and CSS layers

Folio CSS is unlayered by default. Imported directly, it outranks Tailwind
v4's layered utilities regardless of import order. To let Tailwind utilities
override Folio component styles, import Folio into a cascade layer before
`utilities`:

```css
@layer theme, base, components, folio, utilities;
@import 'tailwindcss';
@import '@goodmeow-prj/folio-ui-prj/styles.css' layer(folio);
```

Both systems define unprefixed `--font-sans`, `--font-mono`, `--ease-out`, and
`--ease-in-out`, so those variables can collide; set the values you want after
both imports or theme one side explicitly. Do not import
`@goodmeow-prj/folio-ui-prj/base.css` if the host owns global typography — `styles.css`
is `.folio-` scoped and leaves `body` and headings alone.

### Theme ownership

One system should own `document.documentElement.dataset.theme`. Folio uses
theme ids (`lavender-press`, `night-edition`, `forest-ochre`, etc.) rather than
a `.dark` class. If the host needs class-based dark mode, bridge to it from
`useTheme()` instead of running two theme writers:

```tsx
import { useEffect } from 'react'
import { FOLIO_THEMES, useTheme } from '@goodmeow-prj/folio-ui-prj'

export function DarkModeBridge() {
  const { theme } = useTheme()
  const dark = FOLIO_THEMES.find((item) => item.id === theme)?.dark ?? false
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  return null
}
```

Folio theme tokens already set `color-scheme`; if the host manages
`color-scheme` itself, update it from the same bridge.

### Keyboard shortcuts

`useEditorialShortcuts` handles `j`/`k` section movement, `1`–`0` jumps, `g`
grid toggling, and `Escape`. Pass `activeIndex` to keep its base section in
sync with external navigation such as a `MastheadBand` pager click, and use
`enabled` as a developer gate. Shortcuts are ignored while typing in form
fields or when a modal dialog is open.

```tsx
const [active, setActive] = useState(0)
const [shortcutsOn, setShortcutsOn] = useState(true)

useEditorialShortcuts({
  enabled: shortcutsOn,
  activeIndex: active,
  sectionCount: sections.length,
  onNavigate: setActive,
})
```

Single-character shortcuts should be user-disableable or remappable to satisfy
WCAG 2.1.4 (Character Key Shortcuts); `enabled` lets you wire a preference
toggle, or you can remap keys in your own handler.

### DataIndexTable scroll area

`DataIndexTable` scrolls inside a bounded wrapper (`overflow: auto`) so its
sticky header and mobile sticky first column stay anchored to the table
viewport instead of the page. Override `--folio-index-table-max-height`
(default `70vh`) to change the wrapper height.

## Component catalog

- **Layout:** `Spread`, `Page`, `BodyColumns`, `Rule`
- **Primitives:** `Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`
- **Overlays & chrome:** `Dialog`, `Drawer`, `ThemePanel`, `MastheadBand`,
  `GridOverlay`, `useEditorialShortcuts`, `useModalDialog`
- **Data display:** `DataTable`, `DataIndexTable`, `KpiStrip`, `RatingScale`,
  `StatusCell`, `TrendCell`, `VarianceTable`, `BulletChart`
- **Charts:** `ChartFigure`, `UnitMatrix`, `StackedBarChart`, `DumbbellChart`,
  `RotatedBarsStage`, `Heatmap`, `WaffleLattice`, `LikertBars`,
  `ScrollLineChart`, `ScrollyStackedColumns`, `ScatterPlot`, `WaterfallChart`,
  `LineChart`, `GroupedBarChart`, `RiskMatrix`
- **Theme & utilities:** `FOLIO_THEMES`, `FOLIO_THEME_IDS`,
  `FOLIO_THEME_STORAGE_KEY`, `DEFAULT_FOLIO_THEME`, `DARK_FOLIO_THEME`,
  `isFolioThemeId`, `applyTheme`, `resolveInitialTheme`, `getThemeInitScript`,
  `ThemeContext`, `ThemeProvider`, `useTheme`, `useReveal`, `useCountUp`,
  `useScrollProgress`, `useChartWidth`, `announce`, `toCsv`, `escapeCsvCell`,
  `downloadCsv`, `cx`, `contrastRatio`, `hexToRgb`, `relativeLuminance`,
  `clamp`, `extent`, `linePoints`, `olsRegression`, `scaleLinear`

## Local development

Run from the repository root:

```bash
npm test               # Vitest + Testing Library suite
npm run typecheck      # strict TypeScript check
npm run build          # Vite ESM library + CSS composition + declarations
npm run verify:build   # exports map, CSS contents, and runtime import checks
npm run docs:build     # production build of the Vite docs/playground app
npm run docs:dev       # build library then start the docs dev server
npm run sanitize       # scan tracked files for local paths/secrets
npm run version:check  # verify VERSION, manifests, lockfile, and CHANGELOG
npm run version:bump -- 0.2.0
```

Run `npm run build` before `npm run verify:build`.

## Versioning

`VERSION` is the source of truth (`MAJOR.MINOR.PATCH`, SemVer). Root,
library, and docs package manifests plus `package-lock.json` workspace entries
stay in sync, and each release gets a `## [<version>]` entry in
[`CHANGELOG.md`](./CHANGELOG.md). Use `npm run version:bump -- <semver>`,
update the changelog, then run `npm run version:check`.

## Contributing

Contributions are welcome. Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) for
setup, commands, repository layout, design conventions, and the pull request
checklist. Every PR runs tests, typecheck, build/verify, docs build, sanitize,
and version checks in CI (`.github/workflows/ci.yml`).

## License

This project is licensed under the **GNU General Public License v3.0**
(`GPL-3.0-only`). See [`LICENSE`](./LICENSE) for the full license text.

## Attribution

Folio's design system and visual language are adapted from the Google AI
Studio "Interactive Data Dashboard" template. See
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for the attribution.
