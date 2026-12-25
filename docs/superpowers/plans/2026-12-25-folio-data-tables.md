# Folio UI Framework — Data Tables & CSV Implementation Plan (Plan 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `DataTable<T>`, `DataIndexTable<T>` (debounced search, filter chips, sortable headers, inline bar meters, SVG sparklines, empty reset, CSV export), and formula-safe CSV utilities.

**Architecture:** Typed React 18 generic table components using semantic `<table>` markup, token-only CSS appended to `components.css`, and pure CSV utilities in `src/utils/csv.ts`. Sorting/filtering logic stays inside components; CSV export is a separate tested utility consumed by `DataIndexTable`.

**Tech Stack:** existing workspace (React 18, TypeScript strict, Vitest, jsdom, Testing Library, user-event), plain CSS custom properties from Folio design system.

**Spec:** [`docs/superpowers/specs/2026-12-25-folio-react-framework-design.md`](../specs/2026-12-25-folio-react-framework-design.md) · **Design authority:** Folio design tokens in `packages/folio-ui-framework/src/styles/tokens.css`

Builds on Plans 1–2 in the repository root.

## Global Constraints

- Folio design system is the sole visual authority; exact tokens, `0px` radius, `1px` hairlines, no shadows/glassmorphism, WCAG 2.2 AA 7 themes, tabular lining numerals, responsive sticky-first-column rules.
- Stack: React 18.3+ peer, TypeScript strict, Vitest + jsdom + Testing Library + user-event. No runtime UI dependencies, no CSV library.
- CSS class prefix `folio-`; all CSS uses tokens (`var(--...)`), never hardcoded hex. No `box-shadow`, no non-zero `border-radius`.
- No `dangerouslySetInnerHTML`; all UI copy/tests/comments English.
- Components accept `className` and appropriate HTML props; accessible names/ARIA wiring (`aria-sort`, `aria-pressed`, labels) required.
- Commit after every task by explicit paths on the plan branch; never main.

## Review Focus

1. Sorting is deterministic and null/undefined sort values sort last in both directions; sortable headers expose `aria-sort` and controlled/uncontrolled modes work (Task 1).
2. Search input is debounced at `120ms`; clearing typing schedules empty query, timeout is cleared on unmount, and filtering is case-insensitive (Task 2).
3. CSV output escapes quotes/commas/newlines and neutralizes formula-leading cells (`=`, `+`, `-`, `@`, tab, CR) in both `toCsv` and `downloadCsv` (Task 2).
4. Empty state after filtering/search shows a reset action clearing query, debounce timer and active filter; empty base rows still render the message (Task 2).
5. `DataIndexTable` CSV export contains exactly the currently filtered + sorted rows in visible order, and sparkline/bar meter markup stays accessible/valid when values are flat or empty (Task 2).

---

### Task 1: `DataTable<T>`

**Files:**
- Create: `packages/folio-ui-framework/src/components/DataTable/DataTable.tsx`
- Create: `packages/folio-ui-framework/src/components/DataTable/DataTable.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/data-table-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces:
```ts
export type DataTableSortDirection = 'asc' | 'desc'
export interface DataTableSort { key: string; direction: DataTableSortDirection }
export interface DataTableColumn<T> {
  key: string
  header: ReactNode
  render?: (row: T) => ReactNode
  sortable?: boolean
  sortValue?: (row: T) => string | number | null | undefined
  align?: 'start' | 'num'
}
export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T, index: number) => string | number
  caption?: string
  emptyMessage?: string
  sort?: DataTableSort
  defaultSort?: DataTableSort
  onSortChange?: (sort: DataTableSort) => void
  className?: string
}
```
- `DataTable` is a generic `forwardRef<HTMLTableElement>` component (cast generic function); renders `<div className="folio-data-table-wrap"><table ref={ref} className={cx('folio-data-table', className)}>...` with optional `<caption>`, `<thead>` headers (sortable ones contain `<button type="button" className="folio-table-sort-btn" aria-label={...} onClick={...}>{header}<span className="folio-sort-glyph" aria-hidden="true" /></button>`, `<th>` gets `aria-sort="ascending"|"descending"` only for active sorted column), `<tbody>` rows with `key={rowKey(row, index)}`, cells `className={cx(column.align === 'num' && 'folio-num')}`, custom `render` or `(row as Record<string, ReactNode>)[column.key]`; empty rows render `<tr className="folio-table-empty-row"><td colSpan={columns.length} className="folio-table-empty">{emptyMessage ?? 'No data'}</td></tr>`.
- Sorting: controlled when `sort` prop provided (displayed order derived from `sort`; clicks call `onSortChange` only); uncontrolled uses internal state initialized from `defaultSort`. Clicking a sortable column: same key toggles direction; new key uses `'asc'`. Comparator uses `column.sortValue?.(row) ?? (row as Record<string, unknown>)[column.key]`; numbers compare numerically; strings `localeCompare`; null/undefined/NaN always last regardless of direction; stable tie-break by original index. `data-sort-key`/`data-sort-dir` may be added for tests.

- [ ] **Step 1: Write failing tests** covering: renders caption/headers/rows/custom render/cells with `folio-num`; empty message and custom emptyMessage; uncontrolled click sorting asc→desc and new column asc; controlled `sort` renders given order and click calls `onSortChange` without changing rows; `aria-sort` only on active column; custom `sortValue`; null/undefined values last asc and desc; ref points to `<table>`; rowKey used. Style test reads `components.css`: `.folio-data-table` (`border-collapse: collapse`), `thead th` background `var(--paper-raised)` + `1px solid var(--ink)` top/bottom, `tbody td` bottom `1px solid var(--rule)`, row hover `var(--paper-raised)`, `.folio-table-sort-btn`, `.folio-table-empty`, `.folio-table-meter` (track `--neutral-data`, fill `--violet`, 56×4px), `.folio-num` tabular lining nums; no box-shadow and no non-zero border-radius.

Run focused tests → FAIL modules/styles missing.

- [ ] **Step 2: Implement `DataTable.tsx`, CSS, exports.** Use token-only CSS; numeric cells right-aligned with `font-variant-numeric: lining-nums tabular-nums`; sort button resets native button styling with `1px solid transparent`/hover paper-raised and focus ring. Export from `src/index.ts` (types + component). Run focused/full tests + typecheck → PASS.

- [ ] **Step 3: Commit**

```bash
git add -- packages/folio-ui-framework/src/components/DataTable packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/data-table-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(data): add sortable accessible DataTable"
```

---

### Task 2: CSV Utilities and `DataIndexTable<T>`

**Files:**
- Create: `packages/folio-ui-framework/src/utils/csv.ts`
- Create: `packages/folio-ui-framework/src/utils/csv.test.ts`
- Create: `packages/folio-ui-framework/src/components/DataIndexTable/DataIndexTable.tsx`
- Create: `packages/folio-ui-framework/src/components/DataIndexTable/DataIndexTable.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/data-index-table-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces in `utils/csv.ts`:
```ts
export interface CsvColumn<T> { key: string; header: string; value: (row: T) => string | number | boolean | null | undefined }
export function escapeCsvCell(value: unknown): string
export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string
export function downloadCsv<T>(filename: string, rows: readonly T[], columns: readonly CsvColumn<T>[]): void
```
  - `escapeCsvCell`: null/undefined → `''`; convert to string; neutralize formula starts matching `/^[=+\-@\t\r]/` by prefixing `'`; quote when containing `"`, `,`, `\n`, or `\r`; double inner quotes.
  - `toCsv`: header row from column headers + data rows, `\r\n` line separator, no trailing newline.
  - `downloadCsv`: prepend UTF-8 BOM `\uFEFF`, Blob `text/csv;charset=utf-8;`, `URL.createObjectURL`, temporary `<a download={filename} href=...>`, click, remove, `URL.revokeObjectURL` (guard missing URL/document methods? browser only; keep simple).
- Produces in `components/DataIndexTable/DataIndexTable.tsx`:
```ts
export interface DataIndexColumn<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  sortValue?: (row: T) => string | number | null | undefined
  searchValue?: (row: T) => string
  barValue?: (row: T) => number | undefined      // 0..100 percentage
  sparklineValues?: (row: T) => readonly number[] | undefined
  align?: 'start' | 'num'
}
export interface DataIndexFilter<T> { id: string; label: string; test: (row: T) => boolean }
export interface DataIndexTableProps<T> {
  columns: readonly DataIndexColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T, index: number) => string | number
  caption?: string
  searchPlaceholder?: string
  filters?: readonly DataIndexFilter<T>[]
  csvFilename?: string
  emptyMessage?: string
  className?: string
}
```
  - Renders toolbar `.folio-index-toolbar` with search `<input type="search" className="folio-text-input" aria-label={searchPlaceholder ?? 'Search'} ...>` and if filters exist `.folio-seg-group` with an `All` button (`aria-pressed` active when no filter selected) plus each filter button (`.folio-seg-btn`, `aria-pressed`). Clicking active filter again or `All` clears it.
  - Search: `query` input state; debounce `120ms` via `setTimeout` into `activeQuery`; cleanup clears pending timer. Case-insensitive match against concatenated `column.searchValue?.(row)` strings; empty activeQuery matches all.
  - Order: filter by active filter → search → sort (internal sort state/default none; clicking sortable headers toggles asc/desc; same comparator rules as DataTable with nulls last). Visible order drives DOM rows AND CSV export.
  - Columns: render custom `render` else `(row as Record<string, ReactNode>)[column.key]`; `barValue` renders `<span className="folio-table-meter" role="img" aria-label={`${pct}%`}><span className="folio-table-meter-fill" style={{ width: `${clampedPct}%` }} /></span>`; `sparklineValues` renders `<svg className="folio-sparkline" width="96" height="24" viewBox="0 0 96 24" aria-hidden="true" focusable="false"><polyline fill="none" stroke="var(--violet)" strokeWidth="1.5" points={...} /></svg>` mapping x linearly 0..96 and y inverted 22..2 using min/max (flat series renders horizontal midline; empty/short arrays render empty polyline safely). `align === 'num'` adds `folio-num`.
  - Toolbar has Export CSV `<button type="button" className="folio-fig-table-btn" onClick={...}>Export CSV</button>` calling `downloadCsv(csvFilename ?? 'folio-data.csv', visibleRows, csvColumns)` where csv columns use `column.header` and value `String(column.sortValue?.(row) ?? (row as Record<string, unknown>)[column.key] ?? '')` (avoid `[object Object]` for null → '').
  - Empty visible rows: `<tr className="folio-table-empty-row"><td colSpan={columns.length} className="folio-table-empty">{emptyMessage ?? 'No data'} {hasActiveFilterOrQuery && <button type="button" className="folio-fig-table-btn" onClick={reset}>Reset filters</button>}</td></tr>`; reset clears query, cancels pending timer (sets activeQuery ''), and clears active filter and sort (optional; clears filters/search).
  - Caption optional; forwardRef not required unless trivial; accept `className` on wrapper/table.

- [ ] **Step 1: Write failing CSV tests** (`csv.test.ts`): escape plain, comma, quote+newline, null/undefined, formula cells (`=SUM(A1)`, `+1`, `-2`, `@cmd`, `\t=1`, `\r=1`) prefixed with `'`; `toCsv` exact output with `\r\n` and no trailing newline; `downloadCsv` spies `URL.createObjectURL`/`revokeObjectURL` + anchor click (intercept `HTMLAnchorElement.prototype.click`), assert Blob created with UTF-8 BOM + CSV content and filename download attr.

- [ ] **Step 2: Write failing `DataIndexTable` tests:** renders columns/rows/caption; search debounce with fake timers (immediate input state, rows unchanged before 120ms, filtered after advancing 120ms; case-insensitive; unmount clears timeout); filter chips `All` + custom filters with `aria-pressed`; combine filter + search; sortable headers + aria-sort; bar meter width/aria-label and clamp; sparkline points flat/empty/regular; empty row + reset clears search/filter; Export CSV button passes only visible filtered+sorted rows (spy `URL.createObjectURL`, read Blob text; verify order and excluded rows); styles test reads `components.css` for `.folio-index-toolbar`, `.folio-index-table`, `.folio-sparkline`, `.folio-table-meter-fill`, `.folio-fig-table-btn`, sticky header rule, no box-shadow/non-zero radius.

Run focused tests → FAIL files missing.

- [ ] **Step 3: Implement `csv.ts`, `DataIndexTable.tsx`, CSS, exports.** Use token-only CSS; sticky header (`position: sticky; top: 0; background: var(--paper-raised); z-index: 1`), toolbar flex wrapping, sparkline `display: block`, meter 56×4px track/fill. Export CSV utilities and `DataIndexTable` from `src/index.ts`. Run focused/full tests + typecheck → PASS.

- [ ] **Step 4: Commit**

```bash
git add -- packages/folio-ui-framework/src/utils/csv.ts packages/folio-ui-framework/src/utils/csv.test.ts packages/folio-ui-framework/src/components/DataIndexTable packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/data-index-table-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(data): add DataIndexTable with search, filters, sparklines, and CSV export"
```

---

## Self-Review

- **Spec coverage:** Milestone 4 is `DataTable`, `DataIndexTable`, CSV export; search debounce `120ms`, region filter chips, sortable headers, bar meters, 96×24 sparklines, empty reset, formula-safe CSV, `aria-sort` all covered by Tasks 1–2.
- **Step scan:** every step has exact files, interfaces, test assertions, commands, and commit step. No TBD.
- **Type consistency:** `DataTableSort` names match sort props; `DataIndexColumn` extends table rendering with bar/sparkline/search and reuse comparator semantics; CSV `CsvColumn` shape matches export mapping.
- **Review Focus:** all 5 lines have owning tests in Tasks 1–2.
- **Proportion:** test/interface definitions only; no full implementation bodies.
