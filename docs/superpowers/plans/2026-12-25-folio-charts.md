# Folio UI Framework — Data Visualization & Charts Implementation Plan (Plan 4)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `chart-math`, `ChartFigure`, and all 10 Folio design system accessible SVG/HTML chart archetypes with keyboard navigation, live-synced data tables, reduced-motion safe rendering, and token-only styles.

**Architecture:** Pure math helpers in `src/charts/chart-math.ts`; shared `ChartFigure` caption/data-table wrapper; each chart is an independent React component under `src/charts/<Name>/` using custom SVG/HTML with tokens, `announce`, and `ResizeObserver`-driven responsive `viewBox` where SVG is used. New CSS lives in `src/styles/charts.css`.

**Tech Stack:** existing workspace (React 18, TypeScript strict, Vitest, jsdom, Testing Library, user-event), no charting library.

**Spec:** [`docs/superpowers/specs/2026-12-25-folio-react-framework-design.md`](../specs/2026-12-25-folio-react-framework-design.md) · **Design authority:** Folio design tokens in `packages/folio-ui-framework/src/styles/tokens.css`

Builds on Plans 1–3 in the repository root.

## Global Constraints

- Folio design system is the sole visual authority: palette order Series A `--violet`, B `--vermilion`, C `--magenta`, Anchor `--ink`, Neutral `--neutral-data`; 6-step heatmap `--violet-100..600`; sharp corners; no shadows/glass; 7 WCAG themes; motion tokens + reduced-motion final states.
- Stack: React 18.3+ peer, TypeScript strict, Vitest + jsdom + Testing Library + user-event. No runtime dependencies, no charting libraries, no `dangerouslySetInnerHTML`.
- CSS class prefix `folio-`; token-only colors (no hardcoded hex); no non-zero `border-radius`; no `box-shadow`.
- Every visual figure pairs with a `ChartFigure` caption + "Show data table" toggle; charts expose SVG/ARIA labels and keyboard interaction where interactive.
- All UI copy, docs, tests, comments in English.
- Commit after every task by explicit paths on the plan branch; never main.

## Review Focus

1. `chart-math` edge cases: empty/flat series, single point, zero-variance OLS returns null, `linePoints` safe outputs, scales with inverted ranges (Task 1).
2. `ChartFigure` data table toggle reflects the exact provided rows/columns, uses `aria-expanded`/`aria-controls` with a matching id, and there is only one table per figure when toggled closed/open (Task 1).
3. Div-by-zero and NaN safety across chart scales/bars: zero totals, all-zero values, and negative/empty data do not render `NaN`/`Infinity` SVG attributes or throw (Tasks 2–4).
4. Keyboard accessibility: filter chips/sort/select controls are operable; Heatmap and ScatterPlot implement 2D arrow navigation with roving tabindex; chart marks have accessible names and announce via `announce()` (Tasks 2–4).
5. Reduced-motion and responsive behavior: SVG uses `ResizeObserver` with safe fallback when missing, empty/zero datasets render an explicit empty state, and nothing depends on animation to become readable (Tasks 2–4).

---

### Task 1: `chart-math` and `ChartFigure`

**Files:**
- Create: `packages/folio-ui-framework/src/charts/chart-math.ts`
- Create: `packages/folio-ui-framework/src/charts/chart-math.test.ts`
- Create: `packages/folio-ui-framework/src/charts/ChartFigure.tsx`
- Create: `packages/folio-ui-framework/src/charts/ChartFigure.test.tsx`
- Create: `packages/folio-ui-framework/src/styles/charts.css`
- Test: `packages/folio-ui-framework/tests/chart-figure-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces in `chart-math.ts`:
```ts
export function clamp(value: number, min: number, max: number): number
export function scaleLinear(d0: number, d1: number, r0: number, r1: number): (value: number) => number
export function extent(values: readonly number[]): [number, number]
export function linePoints(values: readonly number[], width: number, height: number, padding?: number): string
export function olsRegression(points: readonly { x: number; y: number }[]): { slope: number; intercept: number; r2: number } | null
```
  - `scaleLinear`: zero-width domain (`d0 === d1`) returns midpoint `(r0+r1)/2` for all inputs (no NaN).
  - `extent([])` → `[0, 0]`.
  - `linePoints`: empty array → `''`; flat series renders horizontal midline; x evenly distributed across `[padding, width-padding]`, y mapped `[height-padding, padding]` with inverted SVG y; `padding` default 2; single point plotted at left/center (no NaN).
  - `olsRegression`: `<2` points or zero x-variance or zero y-variance denominator → `null`; otherwise least squares `{ slope, intercept, r2 }` with `r2` clamped to `[0,1]` and safe for perfect fit.
- Produces `ChartFigure`:
```tsx
export interface ChartFigureColumn { key: string; header: ReactNode; align?: 'start' | 'num' }
export interface ChartFigureProps {
  fig: string
  caption: string
  source?: string
  table: { columns: readonly ChartFigureColumn[]; rows: readonly Record<string, ReactNode>[] }
  children: ReactNode
  className?: string
}
```
  - Renders `<figure className={cx('folio-figure', className)}>{children}<figcaption className="folio-fig-caption">…</figcaption></figure>` with meta (`.folio-fig-number`, `.folio-fig-caption-text`, optional `.folio-fig-source`) and toggle `<button type="button" className="folio-fig-table-btn" aria-expanded={open} aria-controls={tableId} onClick={() => setOpen(!open)}>Show data table</button>` (use `useId`); when open renders `<div id={tableId} className="folio-fig-table-wrap"><table className="folio-data-table"><thead>…</thead><tbody>…</tbody></table></div>` using `table.columns`/`rows` with `folio-num` on numeric cells.

- [ ] **Step 1: Write failing math tests** for clamp; scaleLinear normal/inverted/zero-domain; extent empty/negative; linePoints empty/single/flat/normal coordinates finite and within bounds; olsRegression perfect positive/negative line, known noisy set with expected slope/intercept/r2, <2 points/null for zero variance. Run → FAIL module missing.
- [ ] **Step 2: Implement `chart-math.ts`; run math tests → PASS.**
- [ ] **Step 3: Write failing ChartFigure tests**: renders children, fig number/caption/source; no table initially (`aria-expanded="false"`, `aria-controls` target absent); click shows table with rows/columns and matching id, second click hides; numeric column cells have `folio-num`; custom className. Style test reads `charts.css`/`components.css`: `.folio-figure`, `.folio-fig-caption` top `1px solid var(--rule)`, `.folio-fig-source` uses `var(--font-mono)`, `.folio-fig-table-btn` sharp 32px button with `1px solid var(--ink)`; no box-shadow, no non-zero radius.
- [ ] **Step 4: Implement `ChartFigure.tsx`, append CSS to `charts.css` (create file) and minimal caption/table rules or reuse `.folio-data-table` from Plan 3; export both modules from `src/index.ts`.** Run focused/full tests + typecheck → PASS.
- [ ] **Step 5: Commit**

```bash
git add -- packages/folio-ui-framework/src/charts/chart-math.ts packages/folio-ui-framework/src/charts/chart-math.test.ts packages/folio-ui-framework/src/charts/ChartFigure.tsx packages/folio-ui-framework/src/charts/ChartFigure.test.tsx packages/folio-ui-framework/src/styles/charts.css packages/folio-ui-framework/tests/chart-figure-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(charts): add chart math and accessible ChartFigure"
```

---

### Task 2: Core Charts — `UnitMatrix`, `StackedBarChart`, `DumbbellChart`, `RotatedBarsStage`

**Files:**
- Create: `packages/folio-ui-framework/src/charts/UnitMatrix/UnitMatrix.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/StackedBarChart/StackedBarChart.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/DumbbellChart/DumbbellChart.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/RotatedBarsStage/RotatedBarsStage.tsx` + `.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/charts.css`
- Test: `packages/folio-ui-framework/tests/core-chart-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- `UnitMatrix`: `{ items: readonly { id: string; label: string; value: number; group?: string }[]; groups?: readonly string[]; title?: string; valueFormat?: (value: number) => string; onSelect?: (item: { id: string; label: string; value: number; group?: string }) => void }`; renders `svg.folio-unit-matrix` (role `img`, aria-label title) with `<rect className="folio-unit-rect" tabIndex={0} role="button" aria-label=...>` per visible item (groups filter via `Segmented`-style `.folio-seg-group` buttons: `All` + groups with `aria-pressed`; disabled state not needed), value shown in `<title>` via `valueFormat` default `String`; click/Enter/Space calls `onSelect` and `announce`; empty items show `.folio-chart-empty` text.
- `StackedBarChart`: `{ segments: readonly { key: string; label: string; value: number; series?: 'a' | 'b' | 'c' }[]; title?: string; format?: (value: number) => string }`; renders `svg.folio-stacked-bar` horizontal 100% bar (total <= 0 → empty state), each segment `<rect className="folio-stacked-seg folio-series-{a|b|c}" tabIndex={0} aria-label=...>` width percent finite; legend chips `.folio-legend-chip` with label; keyboard focus/Enter announces value; no NaN when value negative (clamp to 0).
- `DumbbellChart`: `{ rows: readonly { id: string; label: string; baseline: number; latest: number }[]; title?: string; format?: (value: number) => string }`; segmented sort buttons `By Latest`, `By Change`, `By Baseline` with `aria-pressed`; render `svg.folio-dumbbell` (or row list with SVG geometry) ordered by active sort (latest desc, change `latest-baseline` desc, baseline desc; tie-break original index); each row has baseline hollow circle (`.folio-dumbbell-baseline`), latest filled circle (`.folio-dumbbell-latest`), connecting line class `folio-dumbbell-line--up` (`latest >= baseline`, stroke `--violet`) or `--down` (stroke `--vermilion`), row `data-row-id`; empty state.
- `RotatedBarsStage`: `{ items: readonly { id: string; label: string; value: number; series?: 'a' | 'b' | 'c' }[]; max?: number; title?: string; onSelect?: (item: { id: string; label: string; value: number }) => void }`; max defaults to max item value (<=0 fallback 1); renders `.folio-rot-bars` with one `.folio-rot-bar` button (`aria-label` label + value, style height percent, class `folio-rot-bar--{series}` default a) containing base `rot-numeral` and a clipped overlay `.folio-rot-clip > .folio-rot-numeral` with same numeral text (`-90deg` CSS); click/Enter/Space calls onSelect and `announce`; empty state.

- [ ] **Step 1: Write failing tests** covering each chart's render, ARIA roles/labels, filter/sort controls, keyboard activation, empty states, zero/negative safety (no `NaN` in SVG attributes/text), and callbacks/announce (spy on `announce` or check live region text). Style test reads `charts.css` for `.folio-unit-matrix`, `.folio-unit-rect`, `.folio-stacked-bar`, `.folio-stacked-seg`, `.folio-legend-chip`, `.folio-dumbbell`, `.folio-dumbbell-baseline`, `.folio-dumbbell-latest`, `.folio-dumbbell-line--up/--down`, `.folio-rot-bars`, `.folio-rot-bar`, `.folio-rot-numeral`, `.folio-rot-clip`, `.folio-series-a/b/c`, `.folio-chart-empty`; token colors only; no shadow/non-zero radius.
- [ ] **Step 2: Implement charts with shared small helpers (`announce`, `chart-math`), append CSS, export from `index.ts`.** Use `svg` elements with `viewBox`, `role="img"`/`aria-label`, `tabIndex` interactive marks, and token colors via CSS classes (not inline hex). Validate finite numbers before rendering attributes (`Number.isFinite`).
- [ ] **Step 3: Run focused/full tests + typecheck → PASS; commit**

```bash
git add -- packages/folio-ui-framework/src/charts/UnitMatrix packages/folio-ui-framework/src/charts/StackedBarChart packages/folio-ui-framework/src/charts/DumbbellChart packages/folio-ui-framework/src/charts/RotatedBarsStage packages/folio-ui-framework/src/styles/charts.css packages/folio-ui-framework/tests/core-chart-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(charts): add core SVG chart archetypes"
```

---

### Task 3: Matrix & Part-to-Whole — `Heatmap`, `WaffleLattice`, `LikertBars`

**Files:**
- Create: `packages/folio-ui-framework/src/charts/Heatmap/Heatmap.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/WaffleLattice/WaffleLattice.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/LikertBars/LikertBars.tsx` + `.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/charts.css`
- Test: `packages/folio-ui-framework/tests/matrix-chart-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- `Heatmap`: `{ rows: readonly string[]; columns: readonly string[]; values: readonly (readonly number[])[]; min?: number; max?: number; threshold?: number; onThresholdChange?: (value: number) => void; title?: string }`; renders `<table role="grid" className="folio-heatmap">` with caption/title via `aria-label`; header buttons sortable (clicking column header toggles sort by column average desc/asc, `aria-sort` on active header); cells `<td role="gridcell" tabIndex={...} className="folio-heat-cell folio-heat-bin-{0..5} ..." aria-label=...>` mapping values into 6 bins from min/max (defaults extent values; all equal → bin 0 or 3 deterministic; bin 5 adds `folio-heat-bin-dark` for white text); range input `<input type="range" min={min} max={max} value={thresholdValue} aria-label="Threshold" onChange=...>` controls threshold (controlled when `threshold` prop provided + `onThresholdChange`, else internal state); cells with value below threshold get `folio-heat-muted` (`--neutral-data`); 2D arrow-key navigation with roving tabindex (`ArrowLeft/Right/Up/Down`, `Home/End`) moving focus across grid cells; missing matrix cells render empty cell safely.
- `WaffleLattice`: `{ filled: number; hatched?: number; total?: number; label?: string }`; default total `100`; clamp counts 0..total; renders `<svg className="folio-waffle" role="img" aria-label={label}>` with `total` cells (`.folio-waffle-cell` classes `--filled`, `--hatched`, `--empty`) in column-major bottom-left order (or document order with deterministic visual order via CSS/transform; test classes/counts and deterministic `data-index`), 45° hatch `<pattern>` for hatched; `<title>` summary; total <= 0 renders no cells/empty state without NaN.
- `LikertBars`: `{ rows: readonly { id: string; label: string; sd: number; d: number; n: number; a: number; sa: number }[]; title?: string }`; each row renders 5 segments `.folio-likert-seg--sd/d/n/a/sa` using tokens `--vermilion`, `--vermilion-tint`, `--neutral-data`, `--violet-tint`, `--violet`, widths based on normalized total (zero total → zero-width safe); sort toggle `Original` / `By agreement` (agreement = (a+sa) - (sd+d) desc; ties original order), `aria-pressed`; row `data-row-id`; accessible labels per segment.

- [ ] **Step 1: Write failing tests** for Heatmap (dimensions, bins, dark bin class, threshold filtering/muting and controlled callback, sort toggle + aria-sort, 2D arrow/Home/End roving tabindex, empty values safe, no NaN), Waffle (cell counts/classes/pattern/summary/clamp/zero), Likert (segment classes/widths normalized, zero-total safety, sort order toggle, aria-pressed, empty state). Style test reads `charts.css` for `.folio-heatmap`, `.folio-heat-cell`, `.folio-heat-bin-0..5`, `.folio-heat-bin-dark`, `.folio-heat-muted`, `.folio-waffle`, `.folio-waffle-cell`, `.folio-waffle-cell--filled/--hatched/--empty`, `.folio-likert-*`; token-only colors, sticky first column mobile rule, no shadow/non-zero radius.
- [ ] **Step 2: Implement charts, CSS, exports.** Use `clamp`, finite guards, roving tabindex refs, keyboard handlers; announce selection/value changes. Run focused/full tests + typecheck → PASS; commit

```bash
git add -- packages/folio-ui-framework/src/charts/Heatmap packages/folio-ui-framework/src/charts/WaffleLattice packages/folio-ui-framework/src/charts/LikertBars packages/folio-ui-framework/src/styles/charts.css packages/folio-ui-framework/tests/matrix-chart-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(charts): add Heatmap, WaffleLattice, and LikertBars"
```

---

### Task 4: Scroll & Statistical — `ScrollLineChart`, `ScrollyStackedColumns`, `ScatterPlot`

**Files:**
- Create: `packages/folio-ui-framework/src/charts/ScrollLineChart/ScrollLineChart.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/ScrollyStackedColumns/ScrollyStackedColumns.tsx` + `.test.tsx`
- Create: `packages/folio-ui-framework/src/charts/ScatterPlot/ScatterPlot.tsx` + `.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/charts.css`
- Test: `packages/folio-ui-framework/tests/advanced-chart-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- `ScrollLineChart`: `{ points: readonly { label: string; value: number }[]; milestones?: readonly { id: string; label: string; value: number; detail?: ReactNode }[]; title?: string }`; renders `svg.folio-scroll-line` with polyline points from `linePoints` and class `.folio-scroll-line-path` (dash offset CSS), optional accent path; milestone buttons `.folio-milestone-btn` aligned by value ratio (compress via CSS), active milestone state (first default), clicking or ArrowLeft/ArrowRight/Home/End on milestone list changes active button (`aria-pressed`) and detail panel `.folio-milestone-detail`; empty points render empty state `.folio-chart-empty` without NaN.
- `ScrollyStackedColumns`: `{ labels: readonly string[]; series: readonly { key: string; label: string; series?: 'a' | 'b' | 'c'; values: readonly number[] }[]; steps: readonly { id: string; title: string; body: ReactNode; seriesKey?: string }[]; title?: string }`; renders `.folio-scrolly` with steps list (buttons `.folio-scrolly-step`, active index state default 0, clicking sets active), sticky chart SVG `.folio-scrolly-chart` stacked columns per label using active/toggled series; series toggle chips `.folio-legend-chip` with `aria-pressed`, minimum one active enforced (clicking last active does nothing); mode segmented `Absolute` / `Share of total` (`aria-pressed`); active step's `seriesKey` sets highlighted series class and mutes others `.is-muted` (still rendered); zero/empty labels/series → empty state no NaN/div-by-zero.
- `ScatterPlot`: `{ points: readonly { id: string; x: number; y: number; category: string; label?: string }[]; categories: readonly string[]; title?: string; showTrend?: boolean }`; shapes per category index cycle: `circle`, `square`, `triangle`, `diamond`, `ring` (class `folio-scatter-mark--{shape}`), active category chips `.folio-legend-chip` (all active by default; toggling filters points; minimum one active enforced), min-y range input `aria-label="Minimum Y"` default min of points, trend checkbox/button `.folio-fig-table-btn` toggles regression line `.folio-scatter-trend` computed via `olsRegression` of visible points (null hides line); OLS readout `.folio-scatter-stats` shows `slope`, `intercept`, `R²` formatted (e.g. `2 decimals`, `—` if null); 2D arrow-key navigation between visible points with roving tabindex and Enter/Space `announce`; empty points render empty state without NaN.
- [ ] **Step 1: Write failing tests** for ScrollLineChart (polyline points finite, milestone activation click/arrow keys, detail update, empty); ScrollyStackedColumns (step activation, series toggle min-1, share mode changes bar widths, muted/highlight classes, base values finite, empty); ScatterPlot (marks/shapes per category, category chips filter, min-y slider filters, OLS readouts update with visible points and show `—` for null, trend toggle line presence, roving arrow focus, announce, empty). Style test reads `charts.css` for `.folio-scroll-line`, `.folio-milestone-btn`, `.folio-milestone-detail`, `.folio-scrolly`, `.folio-scrolly-step`, `.folio-scrolly-chart`, `.folio-scatter`, `.folio-scatter-mark--circle/square/triangle/diamond/ring`, `.folio-scatter-trend`, `.folio-scatter-stats`, `.folio-chart-empty`; token-only colors, `<560px`/`<768px` compact rules present, no shadow/non-zero radius.
- [ ] **Step 2: Implement charts, CSS, exports.** Reuse `linePoints`, `olsRegression`, `clamp`, `announce`, `Segmented`/buttons; guard `Number.isFinite` on all SVG attrs; guard missing `ResizeObserver` if used (fallback static viewBox). Run focused/full tests + typecheck → PASS; commit

```bash
git add -- packages/folio-ui-framework/src/charts/ScrollLineChart packages/folio-ui-framework/src/charts/ScrollyStackedColumns packages/folio-ui-framework/src/charts/ScatterPlot packages/folio-ui-framework/src/styles/charts.css packages/folio-ui-framework/tests/advanced-chart-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(charts): add scroll, scrollytelling, and scatter OLS charts"
```

---

## Self-Review

- **Spec coverage:** Milestones 5–6: chart math, ChartFigure, all 10 Folio design system archetypes (UnitMatrix, StackedBarChart, DumbbellChart, RotatedBarsStage, Heatmap, WaffleLattice, LikertBars, ScrollLineChart, ScrollyStackedColumns, ScatterPlot/OLS), accessible data tables, keyboard navigation, reduced-motion final states, CSS charts.css.
- **Step scan:** each task lists exact files, interfaces, test assertions, run commands, and commit. No TBD.
- **Type consistency:** shared `chart-math` functions consumed across Tasks 2–4; `announce` from Plan 2; `ChartFigure` independent of specific chart internals; series class naming consistent `folio-series-a/b/c`.
- **Review Focus:** all 5 lines are covered by named tests in Tasks 1–4.
- **Proportion:** interfaces/tests only; implementation bodies left to builders except required behavior notes.
