# Changelog

All notable changes to `@goodmeow-prj/folio-ui-prj` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Data display: `RatingScale` (quarter-step Harvey balls), `StatusCell` and
  `TrendCell` (shape/arrow and favorable-tone helpers with text alternatives),
  `VarianceTable` (computed variance and percent with totals and notes), and
  `BulletChart` (KPI bars with ranges and target markers).
- Charts: `WaterfallChart` (bridge totals and deltas), `LineChart`
  (multi-series with null gaps), `GroupedBarChart` (multi-series bars), and
  `RiskMatrix` (likelihood × impact bubbles with 2D keyboard navigation).
- Docs app pages, props metadata, and demos for every new component; README
  catalog updated.

## [0.1.2] - 2026-12-26

### Fixed

- `KpiStrip` now sizes its grid to the number of items (up to four equal
  columns) instead of leaving empty tracks for two- or three-item strips.
- The mobile `KpiStrip` two-column layout now cascades after the base styles,
  so it actually applies under 768px; odd trailing cells span the full row.
- `ChartFigure`'s data-table toggle now switches its label to "Hide data table"
  while the table is open, then back to "Show data table" when closed.

## [0.1.1] - 2026-12-26

### Security

- `escapeCsvCell` now neutralizes cells whose first non-whitespace character is
  `=`, `+`, `-`, or `@`, and cells starting with control characters, so
  spreadsheet formula triggers hidden behind leading whitespace are quoted with
  a leading apostrophe.
- Pinned GitHub Actions in CI (`actions/checkout`, `actions/setup-node`) to
  immutable commit SHAs.

## [0.1.0] - 2026-12-25

### Added

- Design tokens and 7 WCAG 2.2 AA Folio themes with a contrast test matrix.
- Document-level theme runtime: `ThemeProvider`, `useTheme`, `applyTheme`,
  `resolveInitialTheme`, `getThemeInitScript`, zero-FOUC init script, and
  400ms theme crossfade with reduced-motion clamp.
- Editorial layout primitives: `Spread`, `Page`, `BodyColumns`, `Rule`.
- Form, feedback, overlay, and shell components: `Button`, `Segmented`,
  `TextInput`, `Badge`, `Tooltip`, `Dialog`, `Drawer`, `ThemePanel`,
  `MastheadBand`, `KpiStrip`, `GridOverlay`, `useEditorialShortcuts`, and
  `announce`.
- Data display: `DataTable`, `DataIndexTable` with 120ms debounced search,
  filter chips, sortable headers, inline bar meters, sparklines, empty reset,
  and formula-safe CSV export utilities.
- Charts: `ChartFigure`, chart math helpers, and 10 SVG/HTML archetypes
  (`UnitMatrix`, `StackedBarChart`, `DumbbellChart`, `RotatedBarsStage`,
  `Heatmap`, `WaffleLattice`, `LikertBars`, `ScrollLineChart`,
  `ScrollyStackedColumns`, `ScatterPlot`) with responsive `useChartWidth`.
- Vite library build (ESM + declarations + CSS exports), `verify:build`
  checks, Vite docs/playground app, README, and third-party notices.
- Repository hygiene: `.gitignore`, `scripts/sanitize.mjs`,
  `scripts/check-version.mjs`, `scripts/bump-version.mjs`, `VERSION`,
  `CHANGELOG.md`, and `AGENTS.md`.
