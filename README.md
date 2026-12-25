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
npm install folio-ui-framework
```

## Quickstart

```tsx
import { Button, Page, Spread, ThemeProvider } from 'folio-ui-framework'
import 'folio-ui-framework/styles.css'
// Optional: opt-in global page typography, focus ring, and reduced-motion rules
import 'folio-ui-framework/base.css'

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

- `folio-ui-framework/styles.css` — tokens, component styles, and chart styles
  (`.folio-` scoped; never restyles global `body` or headings)
- `folio-ui-framework/tokens.css` — design tokens and themes only
- `folio-ui-framework/base.css` — opt-in global page typography, focus ring,
  and reduced-motion rules

### Zero-FOUC theme initialization

`ThemeProvider` applies the active theme after mount. To set `data-theme`
before first paint, inject `getThemeInitScript()` into `<head>` at build time
with a Vite plugin:

```ts
// vite.config.ts
import react from '@vitejs/plugin-react'
import { getThemeInitScript } from 'folio-ui-framework'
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

The generated inline script allowlists the 7 theme ids, reads
`localStorage['folio-theme']` inside a `try/catch`, and falls back to
`prefers-color-scheme: dark` → `night-edition`, otherwise `lavender-press`.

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

## Component catalog

- **Layout:** `Spread`, `Page`, `BodyColumns`, `Rule`
- **Primitives:** `Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`
- **Overlays & chrome:** `Dialog`, `Drawer`, `ThemePanel`, `MastheadBand`,
  `GridOverlay`, `useEditorialShortcuts`, `useModalDialog`
- **Data display:** `DataTable`, `DataIndexTable`, `KpiStrip`
- **Charts:** `ChartFigure`, `UnitMatrix`, `StackedBarChart`, `DumbbellChart`,
  `RotatedBarsStage`, `Heatmap`, `WaffleLattice`, `LikertBars`,
  `ScrollLineChart`, `ScrollyStackedColumns`, `ScatterPlot`
- **Theme & utilities:** `FOLIO_THEMES`, `applyTheme`, `resolveInitialTheme`,
  `getThemeInitScript`, `ThemeProvider`, `useTheme`, `useReveal`, `useCountUp`,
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
