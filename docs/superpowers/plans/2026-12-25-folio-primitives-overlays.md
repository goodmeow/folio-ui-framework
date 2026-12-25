# Folio UI Framework — Primitives, Overlays & Shell Implementation Plan (Plan 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the v0.1 primitives (`Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`), overlays (`Dialog`, `Drawer`, `ThemePanel`), and editorial shell (`MastheadBand`, `KpiStrip`, `GridOverlay`, `useEditorialShortcuts`, shared announcer) with tests and CSS.

**Architecture:** React 18 + TypeScript components in the existing `folio-ui-framework` package, native HTML elements (`button`, `input`, `<dialog>`), sharp-corner `.folio-` CSS, token-only colors. Shared modal and announcer utilities avoid duplicated dialog logic.

**Tech Stack:** existing workspace (React 18, TypeScript strict, Vitest, jsdom, Testing Library, user-event), plain CSS custom properties from Folio design system.

**Spec:** [`docs/superpowers/specs/2026-12-25-folio-react-framework-design.md`](../specs/2026-12-25-folio-react-framework-design.md) · **Design authority:** Folio design tokens in `packages/folio-ui-framework/src/styles/tokens.css`

Builds on Plan 1 (Foundation) in the repository root.

## Global Constraints

- Folio design system is the sole visual authority; exact token values, radius `0px`, `1px` hairlines, no shadows/glassmorphism, 7 WCAG 2.2 AA themes, Geist typography, 44px coarse-pointer targets, reduced-motion rules.
- Stack: React 18.3+ peer (`>=18.3.0 <20`), TypeScript strict, Vitest + jsdom + @testing-library/react + user-event. No runtime UI dependencies.
- CSS class prefix `folio-`; public CSS custom properties stay unprefixed. All component CSS uses tokens (`var(--...)`), never hardcoded hex.
- No `dangerouslySetInnerHTML`; theme ids allowlisted; `localStorage` guarded; theme is document-level only.
- All UI copy, docs, logs, tests, and comments are English.
- Components accept `className`, forward refs where a native element exists, spread native HTML attributes, and keep accessible names/ARIA wiring.
- Commit after every task by explicit paths.
- Work on the current git branch created for this plan; never main.

## Review Focus

1. `Button` loading state blocks activation (`disabled` + `aria-busy`) and coarse-pointer CSS targets are 44px (`Button`/`Segmented`/`TextInput` tests + CSS test in Task 1).
2. `Segmented` arrow-key roving skips disabled options and never emits `onChange` for disabled values; controlled/uncontrolled both work (Task 1).
3. `Tooltip` portal cleans up on unmount, Escape dismisses, and `aria-describedby` on the trigger points to the tooltip id (Task 2).
4. Native `<dialog>` overlays sync with the `open` prop, prevent default on `cancel`, call `onClose`, and `ThemePanel` updates the live theme across all 7 radio swatches (Task 3).
5. `useEditorialShortcuts` ignores typing in form fields/contenteditable, cleans up its window listener, and `MastheadBand` cleans up scroll/mobile pager state (Task 4).

---

### Task 1: Form Primitives — `Button`, `Segmented`, `TextInput`

**Files:**
- Create: `packages/folio-ui-framework/src/components/Button/Button.tsx`
- Create: `packages/folio-ui-framework/src/components/Button/Button.test.tsx`
- Create: `packages/folio-ui-framework/src/components/Segmented/Segmented.tsx`
- Create: `packages/folio-ui-framework/src/components/Segmented/Segmented.test.tsx`
- Create: `packages/folio-ui-framework/src/components/TextInput/TextInput.tsx`
- Create: `packages/folio-ui-framework/src/components/TextInput/TextInput.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/form-primitives-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Consumes: `cx` from `../../utils/cx`.
- Produces `Button` (`forwardRef<HTMLButtonElement>`): props `ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'outline' | 'ghost'; size?: 'sm' | 'md' | 'lg'; fullWidth?: boolean; loading?: boolean }`; defaults `variant='solid'`, `size='md'`, `type='button'`; classes `folio-btn folio-btn--{variant} folio-btn--{size}` (+ `folio-btn--full`, `folio-btn--loading`); when `loading`, sets `disabled` and `aria-busy="true"` and renders `<span className="folio-btn-spinner" aria-hidden="true" />` before children; displayName `FolioButton`.
- Produces `Segmented<T extends string = string>` (`forwardRef<HTMLDivElement>`): props `Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & { options: readonly { value: T; label: ReactNode; disabled?: boolean }[]; value?: T; defaultValue?: T; onChange?: (value: T) => void; ariaLabel?: string }`. Renders `<div ref role="group" aria-label={ariaLabel} className="folio-seg-group">` with `<button type="button" className="folio-seg-btn" aria-pressed={active} disabled={option.disabled} tabIndex={roving}>`; controlled when `value !== undefined`, else internal state initialized `defaultValue ?? first enabled value`; clicking an enabled option selects it and calls `onChange`; ArrowRight/ArrowDown/ArrowLeft/ArrowUp select next/previous enabled option (wrapping, skipping disabled), Home/End select first/last enabled; active button has `tabIndex=0`, others `-1`; displayName `FolioSegmented`.
- Produces `TextInput` (`forwardRef<HTMLInputElement>`): props `InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; invalid?: boolean; containerClassName?: string }`. Uses `useId` when `id` omitted; renders `<div className={cx('folio-field', invalidOrError && 'folio-field--invalid', containerClassName)}><label className="folio-field-label" htmlFor={inputId}>{label}</label><input ... className={cx('folio-text-input', className)} aria-invalid={invalidOrError || undefined} aria-describedby={describedBy || undefined} />{hint && <p id={hintId} className="folio-field-hint">{hint}</p>}{error && <p id={errorId} className="folio-field-error">{error}</p>}</div>`; `invalidOrError = invalid || Boolean(error)`; describedBy joins hint/error ids in order; displayName `FolioTextInput`.

- [ ] **Step 1: Write failing form primitive tests**

Test `Button`: defaults (type=button, solid/md classes), click calls handler, `disabled` blocks click, `loading` sets disabled + aria-busy + spinner, variants/sizes/fullWidth classes, className merge, ref points to `<button>`.
Test `Segmented`: renders options with `aria-pressed`; uncontrolled click selects + onChange; controlled `value` reflects prop and onChange without mutating own active state; disabled option click does not call onChange; keyboard `ArrowRight` skips disabled and selects next, `ArrowLeft` wraps, `Home`/`End` select endpoints; `ariaLabel` and group role; ref points to group; roving `tabIndex` (active 0, others -1).
Test `TextInput`: label linked to input via htmlFor/id; hint/error rendered and ids included in `aria-describedby`; `invalid` or `error` sets `aria-invalid="true"` and wrapper `folio-field--invalid`; custom `id` respected; forwards native props/ref; typing with `userEvent.type` calls `onChange`.

Style test `tests/form-primitives-styles.test.ts` reads `components.css` (slice from `.folio-btn` onward or whole file): defines `.folio-btn`, `.folio-btn--solid`, `.folio-btn--outline`, `.folio-btn--ghost`, `.folio-btn--sm/md/lg`, `.folio-btn--full`, `.folio-btn--loading`, `.folio-btn-spinner`, `.folio-seg-group`, `.folio-seg-btn`, `.folio-field`, `.folio-field--invalid`, `.folio-text-input`; contains a `@media (pointer: coarse)` block setting `min-height: 44px` for `.folio-btn`, `.folio-seg-btn`, and `.folio-text-input`; contains no `box-shadow` and no `border-radius` other than `0`/`0px`.

Run: `npm test -w folio-ui-framework -- src/components/Button src/components/Segmented src/components/TextInput tests/form-primitives-styles.test.ts` → FAIL modules/styles missing.

- [ ] **Step 2: Implement the three components and CSS**

Use token-only CSS in `components.css` appended after existing layout rules. Button solid = `background: var(--ink); color: var(--paper); border: 1px solid var(--ink)`; outline = transparent bg, ink border/text; ghost = transparent border, ink text; hover uses `var(--paper-raised)` for outline/ghost and `var(--ink-2)` or opacity-free token for solid; focus-visible `outline: 2px solid var(--violet-ink); outline-offset: 2px`. Spinner: 12px square/circle border using `currentColor` with `@keyframes folio-spin`; under reduced motion no spin animation. Segmented: inline-flex, overlap `-1px` margins, 32px height, active inverted (`background: var(--ink); color: var(--paper)`), disabled muted (`color: var(--ink-3)`), coarse pointer 44px. TextInput: 32px height, `1px solid var(--ink)`, `background: var(--paper-raised)`, padding `0 var(--s-2)`, focus ring; hint `var(--ink-2)`, error `var(--vermilion-ink)`; label `13px` weight 500.

- [ ] **Step 3: Export new components from `src/index.ts` and run tests**

Add named exports `Button`, `Segmented`, `TextInput` (and type exports). Run focused tests; then `npm test -w folio-ui-framework` and `npm run typecheck -w folio-ui-framework` → PASS.

- [ ] **Step 4: Commit**

```bash
git add -- packages/folio-ui-framework/src/components/Button packages/folio-ui-framework/src/components/Segmented packages/folio-ui-framework/src/components/TextInput packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/form-primitives-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(primitives): add Button, Segmented, and TextInput"
```

---

### Task 2: Feedback Primitives — `Badge`, `Tooltip`

**Files:**
- Create: `packages/folio-ui-framework/src/components/Badge/Badge.tsx`
- Create: `packages/folio-ui-framework/src/components/Badge/Badge.test.tsx`
- Create: `packages/folio-ui-framework/src/components/Tooltip/Tooltip.tsx`
- Create: `packages/folio-ui-framework/src/components/Tooltip/Tooltip.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/feedback-primitives-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces `Badge` (`forwardRef<HTMLSpanElement>`): props `HTMLAttributes<HTMLSpanElement> & { variant?: 'gift' | 'sub' | 'follow' | 'share' | 'join' | 'band' }`; default `'follow'`; renders `<span className={cx('folio-badge', \`folio-badge--${variant}\`, className)}>`; displayName `FolioBadge`.
- Produces `Tooltip`: props `{ content: ReactNode; placement?: 'top' | 'right' | 'bottom' | 'left'; children: ReactElement }`; defaults placement `'top'`; wraps children in `<span className="folio-tooltip-trigger" ...handlers>`; on mouse enter/focus sets open; on mouse leave/blur closes; document `keydown` Escape closes while open; when open renders via `createPortal(<div id={tooltipId} role="tooltip" className={cx('folio-tooltip', \`folio-tooltip--${placement}\`)}>{content}</div>, document.body)`; clones child with merged `aria-describedby` including `tooltipId`; `useId` for tooltip id; portal removed when closed/unmounted.

- [ ] **Step 1: Write failing tests**

`Badge`: renders span with default `folio-badge--follow`; every variant maps to class; custom className/ref; text content.
`Tooltip`: initially no `role="tooltip"` in DOM; child has no `aria-describedby` initially (or preserves existing when closed); hover via `userEvent.hover` shows tooltip with content and trigger has `aria-describedby` = tooltip id; unhover hides; focus via `userEvent.tab()` or `fireEvent.focus` shows, blur hides; `fireEvent.keyDown(document, { key: 'Escape' })` hides; placement adds `folio-tooltip--{placement}`; unmount while open removes portal node from body.
Style test: reads `components.css`; defines all 6 `.folio-badge--*` variants, `.folio-tooltip`, `.folio-tooltip-trigger`; `.folio-badge--gift` uses `var(--vermilion)`/`var(--on-vermilion)`, `.folio-badge--sub` uses `var(--violet)`/`var(--on-violet)`, `.folio-badge--band` uses `var(--band)`/`var(--white)`, follow/share/join use `var(--paper)`/`var(--ink)`; tooltip uses `var(--paper-raised)`, `1px solid var(--ink)`, `border-radius: 0`, padding `var(--s-2) var(--s-3)`, max-width `240px`; no box-shadow, no non-zero border-radius.

Run focused tests → FAIL modules/styles missing.

- [ ] **Step 2: Implement `Badge`, `Tooltip`, CSS, exports**

Use tokens only. Keep tooltip handlers on wrapper; use `useEffect` for Escape listener only while open; clone child merging `aria-describedby` strings safely with a helper. Add to `src/index.ts`. Run focused + full tests + typecheck → PASS.

- [ ] **Step 3: Commit**

```bash
git add -- packages/folio-ui-framework/src/components/Badge packages/folio-ui-framework/src/components/Tooltip packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/feedback-primitives-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(primitives): add Badge and accessible Tooltip"
```

---

### Task 3: Overlays — `Dialog`, `Drawer`, `ThemePanel`

**Files:**
- Create: `packages/folio-ui-framework/src/components/Dialog/useModalDialog.ts`
- Create: `packages/folio-ui-framework/src/components/Dialog/Dialog.tsx`
- Create: `packages/folio-ui-framework/src/components/Dialog/Dialog.test.tsx`
- Create: `packages/folio-ui-framework/src/components/Drawer/Drawer.tsx`
- Create: `packages/folio-ui-framework/src/components/Drawer/Drawer.test.tsx`
- Create: `packages/folio-ui-framework/src/components/ThemePanel/ThemePanel.tsx`
- Create: `packages/folio-ui-framework/src/components/ThemePanel/ThemePanel.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/overlay-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces `useModalDialog(open: boolean, onClose: () => void): { dialogRef: RefObject<HTMLDialogElement>; onCancel: (event: React.SyntheticEvent<HTMLDialogElement>) => void; onCloseEvent: () => void }`: effect calls `showModal()` when `open` and not already open, `close()` when `!open` and open (guard missing methods in jsdom); `onCancel` calls `event.preventDefault()` and `onClose()`; `onCloseEvent` calls `onClose()` only when it corresponds to a user/native close (implementation may omit if unused; keep contract).
- Produces `Dialog` (`forwardRef<HTMLDialogElement>`): props `{ open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; className?: string }`; renders `<dialog ref className={cx('folio-dialog', className)} aria-labelledby={titleId} onCancel={onCancel} onClose={onClose}>` with header `<h2 id={titleId} className="folio-dialog-title">{title}</h2>`, `<div className="folio-dialog-body">{children}</div>`, optional `<div className="folio-dialog-footer">{footer}</div>`; displayName `FolioDialog`.
- Produces `Drawer` (`forwardRef<HTMLDialogElement>`): props `{ open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; className?: string }`; same modal hook; classes `folio-drawer`, `folio-drawer-header`, `folio-drawer-title`, `folio-drawer-body`, `folio-drawer-footer`; right-anchored `400px` panel; displayName `FolioDrawer`.
- Produces `ThemePanel` (`forwardRef<HTMLDialogElement>`): props `{ open: boolean; onClose: () => void }`; consumes `useTheme()` (`theme`, `setTheme`, `themes`); renders a right-anchored drawer (`folio-drawer folio-theme-panel`) with title `Themes`, 7 `<label className="folio-theme-option">` radio rows (`<input type="radio" name={groupName} value={id} checked={id === theme} onChange={() => setTheme(id)} />`) each containing a `<span className="folio-theme-swatch" data-swatch={id} style={swatchStyle}>` miniature preview: band strip, text rule, 3 series bars, 6-step ramp; `swatchStyle` uses CSS custom properties from `FOLIO_THEMES` swatches (`--swatch-paper`, `--swatch-band`, `--swatch-a`, `--swatch-b`, `--swatch-c`) — no hardcoded hex; footer includes a close button (`Button` variant outline) calling `onClose`.

- [ ] **Step 1: Write failing overlay tests**

Stub `HTMLDialogElement.prototype.showModal` and `.close` in tests (tracking `.open` property and calls). `Dialog` tests: open calls showModal once; closing prop calls close; `cancel` event calls onClose and `defaultPrevented` is true; `aria-labelledby` references title id; children/footer render; ref points to dialog; displayName. `Drawer` tests: same modal behavior + drawer class/header/footer structure. `ThemePanel` tests: render inside `ThemeProvider`; 7 radios with values; checked equals current theme; selecting another theme calls `setTheme` → `document.documentElement.dataset.theme` updates and radio becomes checked; `data-swatch` present for all 7; each swatch contains band/text/3 bars/6 ramp cells (assert child counts or data attributes); cancel calls onClose; close button calls onClose. Style test: reads components.css; defines `.folio-dialog`, `.folio-dialog-header/body/footer`, `.folio-drawer`, `.folio-drawer-header/body/footer`, `.folio-theme-panel`, `.folio-theme-option`, `.folio-theme-swatch`; `.folio-drawer` has `width: 400px`, `height: 100dvh` (or `100%` with max-height), `border-left: 1px solid var(--ink)`, `background: var(--paper-raised)`; swatch `width: 88px`, `height: 60px`; no box-shadow; no non-zero border-radius.

Run focused tests → FAIL modules/styles missing.

- [ ] **Step 2: Implement hook + components + CSS + exports**

Implement shared `useModalDialog`; avoid duplicate dialog open/close effects across Dialog/Drawer/ThemePanel. CSS sharp corners, native dialog reset (`border`, `padding`, `margin: auto`, `::backdrop { background: var(--scrim) }`), sticky header/footer using `1px solid var(--ink)`; drawer fixed right slide-over at `100dvh`. Update `src/index.ts`. Run focused/full tests + typecheck → PASS.

- [ ] **Step 3: Commit**

```bash
git add -- packages/folio-ui-framework/src/components/Dialog packages/folio-ui-framework/src/components/Drawer packages/folio-ui-framework/src/components/ThemePanel packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/overlay-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(overlays): add Dialog, Drawer, and ThemePanel"
```

---

### Task 4: Shell — `MastheadBand`, `KpiStrip`, `GridOverlay`, `useEditorialShortcuts`, Announcer

**Files:**
- Create: `packages/folio-ui-framework/src/utils/announce.ts`
- Create: `packages/folio-ui-framework/src/utils/announce.test.ts`
- Create: `packages/folio-ui-framework/src/hooks/useEditorialShortcuts.ts`
- Create: `packages/folio-ui-framework/src/hooks/useEditorialShortcuts.test.tsx`
- Create: `packages/folio-ui-framework/src/components/GridOverlay/GridOverlay.tsx`
- Create: `packages/folio-ui-framework/src/components/GridOverlay/GridOverlay.test.tsx`
- Create: `packages/folio-ui-framework/src/components/MastheadBand/MastheadBand.tsx`
- Create: `packages/folio-ui-framework/src/components/MastheadBand/MastheadBand.test.tsx`
- Create: `packages/folio-ui-framework/src/components/KpiStrip/KpiStrip.tsx`
- Create: `packages/folio-ui-framework/src/components/KpiStrip/KpiStrip.test.tsx`
- Modify: `packages/folio-ui-framework/src/styles/components.css`
- Test: `packages/folio-ui-framework/tests/shell-styles.test.ts`
- Modify: `packages/folio-ui-framework/src/index.ts`

**Interfaces:**
- Produces `announce(message: string): void`: lazily creates/updates a singleton `<div data-folio-live-region class="folio-sr-only" aria-live="polite" aria-atomic="true">` in `document.body` (no-op if `document` unavailable); sets text content; export.
- Produces `useEditorialShortcuts(options: { sectionCount?: number; onNavigate?: (index: number) => void; onToggleGrid?: () => void; onEscape?: () => void; enabled?: boolean }): void`: attaches one `keydown` listener on `window` while enabled; ignores events when target is `input`, `textarea`, `select`, or `isContentEditable`; `j`/`k` call `onNavigate` with next/previous clamped index (when `sectionCount` provided); digits `1`–`9`, `0` call `onNavigate(index)` where 1→0 … 9→8, 0→9 when index < sectionCount; `g`/`G` calls `onToggleGrid`; `Escape` calls `onEscape` if provided; removes listener on cleanup.
- Produces `GridOverlay({ visible = false }: { visible?: boolean })`: returns `null` when false; otherwise `<div className="folio-grid-overlay" aria-hidden="true">` with 12 `<span className="folio-grid-overlay-col" />` children.
- Produces `MastheadBand` (`forwardRef<HTMLElement>`): props `{ folio: string; title: string; sections?: readonly { id: string; label: string }[]; activeSection?: number; onNavigate?: (index: number) => void; actionLabel?: string; onAction?: () => void; logo?: ReactNode; previewProgress?: number; className?: string }`; uses `useScrollProgress()` unless `previewProgress` is provided (clamped 0..1); renders `<header className={cx('folio-band', className)}>` with left `.folio-band-folio` + `.folio-band-title`, center `.folio-band-logotype` when `logo`/title; right `.folio-band-pager` desktop buttons (`aria-current="page"` on active, active class `folio-pager-active` with `<span className="folio-pager-circle" aria-hidden="true" />`), mobile toggle button `.folio-band-pager-toggle` with `aria-expanded` toggling `.folio-band-pager-dropdown` list; optional action button `.folio-band-btn` calling `onAction` with `actionLabel`; bottom `<div className="folio-band-progress" style={{ transform: \`scaleX(${progress})\` }} />`; displayName `FolioMastheadBand`.
- Produces `KpiStrip` (`forwardRef<HTMLDivElement>`): props `HTMLAttributes<HTMLDivElement> & { items: readonly { label: string; value: ReactNode; delta?: ReactNode; note?: ReactNode }[] }`; renders `.folio-kpi-strip` with `.folio-kpi-cell` per item; value wrapped in `<span className="folio-kpi-value folio-num">`, label `.folio-kpi-label`, optional `.folio-kpi-delta` (`--violet-ink`), optional `.folio-kpi-note`; displayName `FolioKpiStrip`.

- [ ] **Step 1: Write failing tests**

`announce`: creates one live region in body with polite/atomic attrs and class; second call reuses same node and updates text; works when `document.body` present (jsdom).
`useEditorialShortcuts`: test component calls hook with spies + `sectionCount: 5`; keydown `j`→index 1/clamped, `k`→previous, `1`→0, `5`→4, `0` ignored when index >= count, `g`→toggle, `Escape`→onEscape; events from focused `<input>`, `<textarea>`, `<select>`, and `contentEditable` element are ignored; `enabled: false` ignores; unmount removes listener (spy add/remove or dispatch after unmount).
`GridOverlay`: false/null render; true renders 12 columns and aria-hidden.
`MastheadBand`: renders folio/title/action; pager buttons count + aria-current active; clicking pager calls onNavigate; mobile toggle toggles `aria-expanded` and shows dropdown; action button calls onAction; progress uses `previewProgress` clamp (test `0.5` → `scaleX(0.5)`, out-of-range clamped); without previewProgress uses mocked `useScrollProgress` return; ref points to header.
`KpiStrip`: renders all items, value has `folio-num`, optional delta/note, class/ref forwarding, 0-item safe.
Style test: reads `components.css`; defines `.folio-band` (`position: fixed`, `height: 40px`, `background: var(--band)`, `color: var(--white)`), `.folio-band-progress` (`height: 2px`, `background: var(--band-progress)`, `transform-origin: left`), `.folio-band-btn`, `.folio-band-pager`, `.folio-band-pager-toggle`, `.folio-band-pager-dropdown`, `.folio-pager-circle`, `.folio-grid-overlay` (12-col fixed grid), `.folio-kpi-strip`, `.folio-kpi-cell`, `.folio-kpi-value`, `.folio-sr-only`; no box-shadow; radius only `50%` allowed for pager circle; no non-zero radius elsewhere.

Run focused tests → FAIL files/styles missing.

- [ ] **Step 2: Implement utilities/components/CSS/exports**

Implement `announce` defensively (no `document` → no-op; reuse node; `textContent`). Implement shortcut hook with stable latest-callback refs or effect deps; cleanup on unmount. Style MastheadBand fixed 40px bar, center logotype hidden below 1280px, pager hidden below 768px with toggle visible only below 768px, progress bar 2px, mobile dropdown grid; KPI strip 4 columns with borders top ink/bottom rule and vertical rule dividers collapsing 2×2 at mobile; GridOverlay fixed 12-column grid matching container with `--grid-line`; `.folio-sr-only` visually-hidden rule. Update `src/index.ts`. Run focused/full tests + typecheck → PASS.

- [ ] **Step 3: Commit**

```bash
git add -- packages/folio-ui-framework/src/utils/announce.ts packages/folio-ui-framework/src/utils/announce.test.ts packages/folio-ui-framework/src/hooks/useEditorialShortcuts.ts packages/folio-ui-framework/src/hooks/useEditorialShortcuts.test.tsx packages/folio-ui-framework/src/components/GridOverlay packages/folio-ui-framework/src/components/MastheadBand packages/folio-ui-framework/src/components/KpiStrip packages/folio-ui-framework/src/styles/components.css packages/folio-ui-framework/tests/shell-styles.test.ts packages/folio-ui-framework/src/index.ts
git commit -m "feat(shell): add MastheadBand, KpiStrip, GridOverlay, shortcuts, and announcer"
```

---

## Self-Review

- **Spec coverage:** Milestones 2–3 component list (`Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`, `Dialog`, `Drawer`, `ThemePanel`, `MastheadBand`, `KpiStrip`, `GridOverlay`, `useEditorialShortcuts`, announcer) mapped to Tasks 1–4; no chart/data components (later plans).
- **Step scan:** every task has exact files, interfaces, tests, CSS checks, commands, and commit step.
- **Type consistency:** `useModalDialog` shared across Dialog/Drawer/ThemePanel; `useTheme` consumed by ThemePanel; `cx` and `useScrollProgress` reused; export list extends Plan 1 barrel.
- **Review Focus:** each of the 5 lines is covered by named tests in Tasks 1–4.
- **Proportion:** signatures + test assertions only; no implementation bodies beyond behavioral notes.
