# Folio UI — Standalone React + Vite Component Framework Design

**Date:** 2026-12-25
**Status:** Proposed (awaiting approval)
**Design authority:** Folio design tokens in `packages/folio-ui-framework/src/styles/tokens.css`

---

## 1. Intent & Why

Turn Folio design system into a standalone, reusable React component framework for
Vite applications, with the ergonomics and finish expected from a library
like Ant Design or HeroUI: typed components, a documented public API, a
live docs/playground, and a publishable package.

The gateway project (the sibling gateway repository) already contains
a working Folio implementation in React 18 + Vite (primitives, charts, 7
themes, WCAG tests). That code is **reference material only**: this project
starts greenfield in TypeScript with clean public APIs, following the full
process (spec → plan → TDD → review). Quality and a repeatable process take
priority over speed.

## 2. Goals

- Ship a TypeScript React component library built with Vite library mode,
  usable from any Vite + React + TypeScript app.
- Implement Folio design system faithfully: 7 WCAG 2.2 AA themes, typography scale,
  8pt spacing, editorial layout primitives, sharp `0px` corners, `1px`
  hairlines (no shadows/glassmorphism), motion tokens, reduced-motion rules,
  and accessible focus rings.
- Provide runtime theming: `ThemeProvider`, `useTheme`, theme persistence,
  `prefers-color-scheme: dark` fallback, zero-FOUC init helper, and `400ms`
  theme crossfade clamped for reduced motion.
- Ship the expanded v0.1 component set matching Folio design system:
  - Layout primitives: `Spread`, `Page`, `BodyColumns`, `Rule`.
  - Chrome & overlays: `MastheadBand`, `ThemePanel`, `Dialog`, `Drawer`,
    `GridOverlay`, `useEditorialShortcuts`.
  - Primitives: `Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`.
  - Data: `DataTable`, `DataIndexTable` (debounced search, filter chips,
    sortable headers, bar meters, `96×24` sparklines, empty reset,
    formula-safe CSV export), `KpiStrip`.
  - Charts: `ChartFigure` plus all 10 Folio design system archetypes —
    `UnitMatrix`, `StackedBarChart`, `DumbbellChart`, `RotatedBarsStage`,
    `ScrollLineChart`, `ScrollyStackedColumns`, `Heatmap`, `WaffleLattice`,
    `LikertBars`, `ScatterPlot` (live OLS `slope`/`intercept`/`R²`).
  - Shared utilities/hooks: reveal observer + count-up + single rAF scroll
    loop, polite `aria-live` announcer, CSV and OLS math helpers.
- Provide a Vite docs/playground app with a live theme switcher and one page
  per component.
- Enforce quality gates: strict TypeScript, Vitest + Testing Library +
  user-event, axe-core accessibility checks, programmatic 7-theme WCAG
  contrast tests, typecheck, library build, and docs build.

## 3. Non-Goals & Anti-Goals

- **Not an application framework:** no router, state manager, SSR/SSG,
  CLI, or code generator. Vite SPA is the only target in v0.1.
- **Not full AntD breadth in v0.1:** only Folio design system's documented patterns.
  Future components (Select, Checkbox, Tabs, Toast, Pagination) follow the
  same contract in later specs.
- **No runtime UI dependencies:** no `antd`, `@ant-design/*`, Headless UI,
  Radix, React Aria, Tailwind, CSS-in-JS, or charting libraries. React and
  ReactDOM are peer dependencies; everything else is custom CSS and SVG.
- **No app-specific logic:** no gateway API, polling, auth, or broadcast
  domain code; components stay generic.
- **No publishing automation in v0.1:** package is publish-ready, but CI
  release/npm publish is out of scope.
- **Anti-goals:** rounded corners (except the 20px pager dot and half-moon
  theme glyph), drop shadows, frosted glass, inline style overrides for
  colors, raw HTML injection (`dangerouslySetInnerHTML`), unvalidated theme
  ids, or breaking Folio design system tokens.

## 4. Constraints

- Folio design system is the sole visual authority; exact token values and type
  scale come from it verbatim.
- Stack: Node 24, npm workspaces, Vite 7, React 18.3+ (peer `>=18.3.0 <20`),
  TypeScript strict, Vitest, jsdom, @testing-library/react, user-event,
  @testing-library/jest-dom, axe-core.
- ESM-only output for Vite consumers; declarations via `tsc`.
- CSS class prefix `folio-`; public CSS custom properties stay unprefixed
  exactly as in the Folio design system.
- Theme ids are strictly allowlisted to the 7 Folio design system themes; invalid
  values fall back to `lavender-press`.
- No `dangerouslySetInnerHTML` in library components; `localStorage` access
  is try/catch guarded.
- All UI copy, docs, logs, tests, and comments are English.
- Working package name: `folio-ui-framework` (single package; available on
  npm at design time).
- Provenance: Folio design system is an adaptation of the Google AI Studio
  "Interactive Data Dashboard" bundled template. Ship a
  `THIRD_PARTY_NOTICES.md` crediting Google AI Studio.
- Theme scope is document-level only (`document.documentElement`), matching
  Folio design system's `:root[data-theme]` selectors; no subtree `target` option in
  v0.1 (portals render under `body`, outside any subtree).
- `styles.css` contains tokens + component/chart CSS with `.folio-` prefixed
  classes and does not restyle consumer `body`/headings. Global page
  typography, reset, focus ring, and reduced-motion rules live in an opt-in
  `base.css` export.

## 5. Approaches Considered

- **A — Extract gateway Folio into a package:** fastest and visually proven,
  but API starts shaped by dashboard/overlay needs and requires untangling
  app coupling; rejected because speed is not the priority.
- **B — Greenfield TypeScript library with clean APIs (chosen):** design the
  public API deliberately, port behavior/visual references from gateway only
  as reference, TDD each component, full spec → plan → review process.
- **C — CSS-first multi-framework package (tokens + React + optional web
  components):** widest surface and double implementation cost; unnecessary
  for a React + Vite target.

Chosen: **B**.

## 6. Repository & Package Architecture

```text

├── opencode.jsonc
├── package.json                  # private workspace root; scripts
├── tsconfig.base.json
├── .opencode/commands/           # superpowers slash commands
├── packages/folio-ui-framework/
│   ├── package.json              # name: folio-ui-framework, ESM, exports map
│   ├── vite.config.ts            # library mode
│   ├── tsconfig.json
│   ├── tsconfig.build.json       # declaration emit
│   ├── vitest.config.ts
│   ├── src/
│   │   ├── index.ts              # public exports
│   │   ├── styles/
│   │   │   ├── tokens.css        # Folio design system tokens + 7 themes
│   │   │   ├── base.css          # typography, focus ring, reduced motion
│   │   │   ├── components.css    # component classes
│   │   │   └── charts.css        # chart classes
│   │   ├── theme/
│   │   │   ├── themes.ts         # FOLIO_THEMES, ids, labels, swatches
│   │   │   ├── theme.ts          # resolveInitialTheme, applyTheme
│   │   │   ├── init.ts           # getThemeInitScript zero-FOUC helper
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── useTheme.ts
│   │   ├── components/
│   │   │   ├── Layout/           # Spread, Page, BodyColumns, Rule
│   │   │   ├── Button/
│   │   │   ├── Segmented/
│   │   │   ├── TextInput/
│   │   │   ├── Badge/
│   │   │   ├── Tooltip/
│   │   │   ├── Dialog/
│   │   │   ├── Drawer/
│   │   │   ├── ThemePanel/
│   │   │   ├── GridOverlay/
│   │   │   ├── DataTable/
│   │   │   ├── DataIndexTable/
│   │   │   ├── MastheadBand/
│   │   │   └── KpiStrip/
│   │   ├── charts/
│   │   │   ├── chart-math.ts
│   │   │   ├── ChartFigure.tsx
│   │   │   ├── UnitMatrix/
│   │   │   ├── StackedBarChart/
│   │   │   ├── DumbbellChart/
│   │   │   ├── RotatedBarsStage/
│   │   │   ├── ScrollLineChart/
│   │   │   ├── ScrollyStackedColumns/
│   │   │   ├── Heatmap/
│   │   │   ├── WaffleLattice/
│   │   │   ├── LikertBars/
│   │   │   └── ScatterPlot/
│   │   ├── hooks/
│   │   │   ├── useReveal.ts
│   │   │   ├── useCountUp.ts
│   │   │   ├── useScrollProgress.ts
│   │   │   └── useEditorialShortcuts.ts
│   │   └── utils/
│   │       ├── cx.ts
│   │       ├── contrast.ts       # test/reference WCAG contrast math
│   │       ├── csv.ts            # formula-safe CSV export
│   │       └── stats.ts          # OLS regression
│   └── tests/                    # contrast matrix + build/export checks
├── apps/docs/
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/                      # docs shell, theme switcher, pages
└── docs/superpowers/{specs,plans}/
```

### Packaging & Build Decisions

- Single ESM library package `folio-ui-framework`; `"sideEffects": ["*.css"]`.
- Exports map:
  - `.` → `./dist/index.js` + `./dist/index.d.ts`
  - `./styles.css` → built CSS (tokens + components + charts; `.folio-` scoped)
  - `./tokens.css` → tokens-only CSS
  - `./base.css` → opt-in global page typography, focus ring, reduced motion
- Vite library mode builds JS; `tsc -p tsconfig.build.json --emitDeclarationOnly`
  emits type declarations; CSS is emitted as stable named assets.
- `peerDependencies`: `react`, `react-dom` (`>=18.3.0 <20`);
  `devDependencies` hold build/test tooling. No runtime dependencies.
- Co-located component tests (`src/**/*.test.tsx`) plus shared contrast and
  export tests in `tests/`.

### Theme API

- `FOLIO_THEMES`: readonly array of `{ id, label, note, dark, swatches }` for
  all 7 themes; `FolioThemeId` union; `FOLIO_THEME_STORAGE_KEY = 'folio-theme'`.
- `resolveInitialTheme(saved, prefersDark)` → valid saved id, else
  `night-edition` when dark, else `lavender-press`.
- `applyTheme(themeId, { animate, persist, storageKey })` → sets `data-theme`
  on `document.documentElement`, persists safely, updates
  `<meta name="theme-color">` from computed `--band`, dispatches
  `folio:themechange` with `{ theme }`, uses View Transitions when available
  else `.theme-fading` for `400ms`, commits immediately under reduced motion.
- `ThemeProvider` manages uncontrolled theme state (`defaultTheme`,
  `storageKey`, `persist`) and exposes `useTheme()` returning
  `{ theme, setTheme, themes }`. Invalid values are ignored/rejected. No
  subtree `target` theming in v0.1.
- `ThemePanel` renders the slide-over native `<dialog>` with the 7 pure-CSS
  `88×60` swatch cards and wires `useTheme()`; `GridOverlay` is the opt-in
  `G`-toggled 12-column debug grid.
- `getThemeInitScript({ storageKey })` returns the inline `<head>` script
  string for zero-FOUC setup in Vite `index.html`.

### Component & Chart API Direction

- All components accept `className`, forward refs where a native element
  exists, spread appropriate native HTML attributes, and type props strictly.
- **Layout:** `Spread` (`spined`, `id`), `Page` (`side: 'left' | 'right'`),
  `BodyColumns`, and `Rule` (`strong` default, `light`) export Folio design system's
  spread/spine/prose/rule layout as tested React components.
- **Button:** `variant: 'solid' | 'outline' | 'ghost'`, `size: 'sm' | 'md' | 'lg'`,
  `fullWidth`, `loading`; 44px coarse-pointer target rule.
- **Segmented:** typed options list, controlled/uncontrolled value,
  `aria-pressed` buttons, arrow-key roving focus, disabled options.
- **TextInput:** `label`, `hint`, `error`, `invalid`, native input props,
  wired `id`/`aria-describedby`/`aria-invalid`.
- **Badge:** editorial badge variants (`gift`, `sub`, `follow`, `share`,
  `join`, `band`) using Folio design system contrast pairs (`--on-vermilion` on
  `--vermilion`, `--on-violet` on `--violet`, etc.).
- **Tooltip:** hover + focus trigger, Escape dismiss, placement
  `top|right|bottom|left`, portal to body, sharp `#tt` styling, wired
  `aria-describedby`.
- **Dialog / Drawer:** controlled native `<dialog>` (`open`, `onClose`,
  `title`, `children`, `footer`); modal focus trapping/Escape from native
  dialog; Drawer right-anchored `400px` `theme-panel` layout.
- **DataTable<T>:** typed `columns` (`key`, `header`, `render?`, `sortable?`,
  `align?`), `rows`, `rowKey`, controlled/uncontrolled sort, sortable button
  headers with `aria-sort`, numeric right alignment, empty state, caption.
- **MastheadBand:** fixed 40px band with folio number, running title,
  center logotype (`>= 1280px`), numbered pager with animated circle, mobile
  pager dropdown, optional action, rAF scroll-progress bar; single shared
  passive scroll listener cleaned up on unmount.
- **`useEditorialShortcuts` / `GridOverlay`:** opt-in `J`/`K`, `1`–`9`/`0`,
  `G`, `Escape` handling ignored inside form fields/contenteditable; `G`
  toggles the 12-column overlay.
- **KpiStrip:** 4-column KPI cells collapsing to 2×2 on mobile; value,
  label, optional delta/note with tabular lining numerals; count-up helper.
- **DataIndexTable<T>:** full-width sticky-header table with 120ms debounced
  search, filter chips, sortable headers, inline bar meters, 96×24 SVG
  sparklines, empty-state reset, and formula-safe UTF-8 CSV download of the
  active filtered/sorted rows.
- **Charts:** custom accessible SVG with token palette order; shared
  `ChartFigure` renders caption + live-synced "Show data table" toggle
  (accessible table fallback). Implement the 10 Folio design system archetypes with
  their specified mechanics: `UnitMatrix`, `StackedBarChart`,
  `DumbbellChart`, `RotatedBarsStage` (dual-layer clip inversion),
  `ScrollLineChart` + milestones, `ScrollyStackedColumns`,
  `Heatmap` (6-step ramp, threshold, 2D arrow grid), `WaffleLattice`,
  `LikertBars`, and `ScatterPlot` with live OLS regression. All charts use
  `ResizeObserver`, roving keyboard navigation, polite `aria-live`
  announcements, and reduced-motion final states.

### Docs / Playground

- `apps/docs` is a Vite React TS app consuming `folio-ui-framework` via
  workspace.
- Shell shows Folio masthead, sidebar navigation, and live 7-theme switcher
  (uses `ThemeProvider`), plus zero-FOUC init script in `index.html`.
- One page per component with live examples, install/import snippet, props
  summary, and accessibility notes. Charts include data-table toggle demos.

### Accessibility & Testing Strategy

- Each component has RTL tests for rendering, props, interaction, keyboard
  behavior, ARIA wiring, and cleanup (scroll/timers/portals/observers).
- Chart tests cover keyboard navigation (including 2D arrows in Heatmap and
  ScatterPlot), live-synced data tables, `ResizeObserver` viewBox updates,
  reduced-motion final states, OLS math, and CSV escaping/formula safety.
- Shortcut tests cover `J`/`K`, numeric jumps, `G`, `Escape`, and ignoring
  shortcuts while typing in form fields.
- axe-core assertions on rendered component examples (no violations in
  default and `night-edition` themes).
- Programmatic contrast test computes WCAG 2.2 ratios for all 7 themes:
  - `>= 4.5:1` text/badge/heatmap pairs: `ink/paper`, `ink-2/paper`,
    `ink-3/paper`, `ink-3/paper-raised`, `white/band`, `violet-ink/paper`,
    `vermilion-ink/paper`, `on-violet/violet`, `on-vermilion/vermilion`,
    `on-magenta/magenta`, `vermilion-ink/paper-raised`, `ink/paper-raised`,
    `ink-2/paper-raised`, `ink/violet-100..400`, `ink/neutral-data`,
    `white/violet-500..600`.
  - `>= 3.0:1` graphic pairs only: `violet/paper`, `vermilion/paper`,
    `magenta/paper`. Decorative tokens (`--rule`, `--neutral-data`, tints)
    are excluded from the contrast gate.
- Library build verification checks emitted files and exports map; docs app
  production build must pass.

## 7. Delivery Milestones

1. **Foundation:** workspace scaffold, strict TS/Vitest config, tokens.css,
   theme runtime (`themes`, `applyTheme`, `ThemeProvider`, `useTheme`,
   `getThemeInitScript`, theme-color meta + event), contrast test matrix,
   opt-in base CSS, layout primitives (`Spread`, `Page`, `BodyColumns`,
   `Rule`), reveal/count-up/scroll hooks.
2. **Primitives:** `Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`.
3. **Overlays & shell:** `Dialog`, `Drawer`, `ThemePanel`, `MastheadBand`,
   `KpiStrip`, `GridOverlay`, `useEditorialShortcuts`, aria-live announcer.
4. **Data display:** `DataTable<T>`, `DataIndexTable<T>`, CSV utility.
5. **Core charts:** `ChartFigure`, `UnitMatrix`, `StackedBarChart`,
   `DumbbellChart`, `RotatedBarsStage`, `Heatmap`.
6. **Advanced charts:** `ScrollLineChart`, `ScrollyStackedColumns`,
   `WaffleLattice`, `LikertBars`, `ScatterPlot` (OLS), chart math and
   accessibility tests.
7. **Docs app & package verification:** docs pages, theme switcher, library
   build/type declarations/exports verification.

Each milestone yields working, tested software on its own.

## 8. Left to the Builder

- Exact file contents, helper internals, and test assertions are locked by
  the implementation plan, not this design.
- Docs page copy and example datasets.
- Visual fine-tuning within Folio design system token values (spacing within the 8pt
  scale, exact chart geometry) as long as layout, contrast, radius, hairline,
  and reduced-motion rules hold.
