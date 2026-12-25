# Folio — Editorial Data & Dashboard Design System (`DESIGN.md`)

## 1. Visual Philosophy & Aesthetic Direction
**Folio** is an editorial, print-inspired data visualization and web design system modeled after Swiss graphic design, broadsheet journalism, and archival monographs.

### Core Principles
- **Zero-Radius Precision**: Sharp `0px` corners on all buttons, inputs, tables, tooltips, drawers, and chart bars (only the active pager indicator dot and half-moon theme glyph use `50%` circles).
- **Hairline Hierarchy Over Shadows**: No drop shadows or blurry glassmorphism. Depth and separation come exclusively from `1px` hairline rules (`--rule`), high-contrast ink rules (`--ink`), and subtle surface elevation (`--paper` vs `--paper-raised`).
- **Two-Page Spread Architecture**: Content is structured as numbered editorial spreads on a 12-column grid divided by a vertical `1px` center spine on desktop (`>= 1024px`).
- **Tactile Paper & Ink Palette**: Curated paper stocks (lilac stock, warm newsprint, charcoal, oat paper, cream risograph) paired with WCAG 2.2 AA verified ink and 3-series data palettes.
- **Typographic Monumentality**: Oversized fluid display headlines and rotated `-90deg` tabular numerals anchor each spread alongside restrained `15–16px` editorial body columns (`max-width: 42ch`).

---

## 2. Color System & 7 WCAG 2.2 AA Themes

All colors are semantic CSS custom properties on `:root` (switched via `data-theme="<id>"`). Every theme guarantees WCAG 2.2 AA contrast (`>= 4.5:1` for text, `>= 3.0:1` for UI & graphics).

### Semantic Token Roles
| Token | Role |
|---|---|
| `--paper` | Primary page canvas / paper stock |
| `--paper-raised` | Elevated surface (table headers, inputs, tooltips, drawer, hover rows) |
| `--ink` | Primary text, strong `1px` rules, active button fill |
| `--ink-2` | Secondary body copy, captions, table headers |
| `--ink-3` | Muted metadata, kickers, axis ticks, disabled borders |
| `--rule` | Structural `1px` grid dividers, spine, table row borders |
| `--band` | Fixed `40px` top masthead bar background |
| `--white` | Foreground ink on `--band` and dark heatmap cells (`500`–`600`) |
| `--violet` / `--violet-ink` | Data Series A fill / Series A text on paper (also focus ring) |
| `--vermilion` / `--vermilion-ink` | Data Series B fill / Series B text on paper |
| `--magenta` | Data Series C fill |
| `--on-violet` / `--on-vermilion` / `--on-magenta` | Accessible foreground text placed on top of Series A/B/C fills |
| `--violet-100` … `--violet-600` | 6-step sequential heatmap ramp |
| `--violet-tint` / `--vermilion-tint` | Soft tint accents for comparative/secondary chart fills |
| `--neutral-data` | Neutral baseline track / "Other" series / below-threshold cells |

### Complete Theme CSS Tokens (All 7 Themes)
```css
:root {
  --band-hairline: color-mix(in srgb, var(--white) 45%, transparent);
  --band-rule: color-mix(in srgb, var(--white) 25%, transparent);
  --band-progress: color-mix(in srgb, var(--white) 60%, transparent);
  --grid-line: color-mix(in srgb, var(--violet) 15%, transparent);
  --scrim: color-mix(in srgb, var(--ink) 38%, transparent);
  color-scheme: light;
}

:root[data-theme="night-edition"] {
  --scrim: color-mix(in srgb, #000000 62%, transparent);
  color-scheme: dark;
}

/* 1. Lavender Press (Default) — Violet masthead, lilac stock, vermilion signal */
:root,
:root[data-theme="lavender-press"] {
  --paper: #E8E6EF; --paper-raised: #F4F3F8;
  --ink: #121116; --ink-2: #4A4752; --ink-3: #625F6B; --rule: #B8B4C4;
  --band: #6C50F6; --white: #FFFFFF;
  --violet: #7C63FF; --violet-ink: #5A3BE6;
  --vermilion: #E2492C; --vermilion-ink: #B5321A;
  --magenta: #C04BD9;
  --on-violet: #121116; --on-vermilion: #121116; --on-magenta: #121116;
  --violet-100: #E4DFFC; --violet-200: #C9BEFB; --violet-300: #A797FC;
  --violet-400: #7C63FF; --violet-500: #5A3BE6; --violet-600: #3A22A8;
  --vermilion-tint: #F2A391; --violet-tint: #B9ABFB; --neutral-data: #CFCBD9;
}

/* 2. Newsprint — Warm uncoated stock, black masthead, cobalt & brick inks */
:root[data-theme="newsprint"] {
  --paper: #F0EADB; --paper-raised: #F8F4EA;
  --ink: #1A1714; --ink-2: #4A4239; --ink-3: #655B4F; --rule: #C9BEA9;
  --band: #1A1714; --white: #F0EADB;
  --violet: #2C4F8C; --violet-ink: #2C4F8C;
  --vermilion: #B23A1E; --vermilion-ink: #9E3219;
  --magenta: #8C6A1C;
  --on-violet: #F8F4EA; --on-vermilion: #F8F4EA; --on-magenta: #F8F4EA;
  --violet-100: #E4E3E0; --violet-200: #C3CAD6; --violet-300: #94A5C0;
  --violet-400: #6D84AC; --violet-500: #2C4F8C; --violet-600: #1B2F57;
  --vermilion-tint: #E6AE9C; --violet-tint: #A9B8D2; --neutral-data: #D6CDBB;
}

/* 3. Night Edition — Charcoal pages, amber masthead for after-hours reading */
:root[data-theme="night-edition"] {
  --paper: #121318; --paper-raised: #1C1E25;
  --ink: #ECEAF2; --ink-2: #B9B6C4; --ink-3: #9893A3; --rule: #3A3C47;
  --band: #F2B84B; --white: #121318;
  --violet: #8FA2FF; --violet-ink: #A9B6FF;
  --vermilion: #FF7A59; --vermilion-ink: #FF8F73;
  --magenta: #E58AF0;
  --on-violet: #121318; --on-vermilion: #121318; --on-magenta: #121318;
  --violet-100: #1E2133; --violet-200: #283063; --violet-300: #33408A;
  --violet-400: #3F52A8; --violet-500: #8FA2FF; --violet-600: #C7D0FF;
  --vermilion-tint: #6B3A30; --violet-tint: #3B437A; --neutral-data: #3A3C47;
}

/* 4. Gazette Mono — High-contrast black on white editorial monochrome */
:root[data-theme="gazette-mono"] {
  --paper: #FFFFFF; --paper-raised: #F4F4F4;
  --ink: #0A0A0A; --ink-2: #3D3D3D; --ink-3: #595959; --rule: #BDBDBD;
  --band: #0A0A0A; --white: #FFFFFF;
  --violet: #4A4A4A; --violet-ink: #0A0A0A;
  --vermilion: #8C8C8C; --vermilion-ink: #4A4A4A;
  --magenta: #6B6B6B;
  --on-violet: #FFFFFF; --on-vermilion: #0A0A0A; --on-magenta: #FFFFFF;
  --violet-100: #F0F0F0; --violet-200: #D6D6D6; --violet-300: #B3B3B3;
  --violet-400: #8C8C8C; --violet-500: #4A4A4A; --violet-600: #1F1F1F;
  --vermilion-tint: #CFCFCF; --violet-tint: #A6A6A6; --neutral-data: #E0E0E0;
}

/* 5. Swiss Poster — International Style red & black with cobalt counterpoint */
:root[data-theme="swiss-poster"] {
  --paper: #F3F1EC; --paper-raised: #FBFAF7;
  --ink: #111111; --ink-2: #3F3F3F; --ink-3: #5E5E5E; --rule: #C4C1BA;
  --band: #D7141A; --white: #FFFFFF;
  --violet: #D7141A; --violet-ink: #B5101A;
  --vermilion: #1E4FD6; --vermilion-ink: #1A44B8;
  --magenta: #808080;
  --on-violet: #FFFFFF; --on-vermilion: #FFFFFF; --on-magenta: #111111;
  --violet-100: #F6E3DF; --violet-200: #F0BDB5; --violet-300: #E88A7F;
  --violet-400: #E0564C; --violet-500: #C21218; --violet-600: #7E0B10;
  --vermilion-tint: #B5C6F2; --violet-tint: #EFA49C; --neutral-data: #D9D6CF;
}

/* 6. Forest & Ochre — Field-guide greens, ochre & rust on oat paper */
:root[data-theme="forest-ochre"] {
  --paper: #EAE6D6; --paper-raised: #F4F1E6;
  --ink: #18201A; --ink-2: #3F4A40; --ink-3: #58625A; --rule: #BDB89F;
  --band: #24432E; --white: #F4F1E6;
  --violet: #3B7A4B; --violet-ink: #2C6339;
  --vermilion: #8F5B06; --vermilion-ink: #835406;
  --magenta: #A5432A;
  --on-violet: #F4F1E6; --on-vermilion: #F4F1E6; --on-magenta: #F4F1E6;
  --violet-100: #E3E5D3; --violet-200: #C3D3B6; --violet-300: #9DBB92;
  --violet-400: #76A06F; --violet-500: #2F6A3F; --violet-600: #1B3F26;
  --vermilion-tint: #E2C48B; --violet-tint: #A9C6A3; --neutral-data: #D3CDB6;
}

/* 7. Riso Pastel — Two-drum risograph: fluoro pink & medium blue on cream */
:root[data-theme="riso-pastel"] {
  --paper: #F7F2E8; --paper-raised: #FDFAF4;
  --ink: #22203A; --ink-2: #4C4864; --ink-3: #625E7A; --rule: #D9CFE0;
  --band: #D6246E; --white: #FFFFFF;
  --violet: #0074BE; --violet-ink: #005E9C;
  --vermilion: #D6246E; --vermilion-ink: #B01A58;
  --magenta: #007F78;
  --on-violet: #FFFFFF; --on-vermilion: #FFFFFF; --on-magenta: #FFFFFF;
  --violet-100: #EAF1F7; --violet-200: #CFE3F2; --violet-300: #A6CDEB;
  --violet-400: #6FB0E0; --violet-500: #0067A8; --violet-600: #00446F;
  --vermilion-tint: #F7B6CF; --violet-tint: #B5D8F2; --neutral-data: #E3DCEB;
}
```

---

## 3. Typography

### Font Families
- **UI & Editorial Sans**: `"Geist", "Inter", "Helvetica Neue", Arial, system-ui, sans-serif` (`weights 300–700`)
- **Metadata & Dates Mono**: `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (`weights 400, 500`)

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```

### Fluid Type Scale & Usage
| Role | Token | Size | Weight | Line Height | Tracking | Notes |
|---|---|---|---|---|---|---|
| Monumental Numeral | `--t-numeral` | `clamp(96px, 13vw, 232px)` | `400` | `0.78` | `-0.045em` | Rotated `-90deg`, tabular lining nums |
| Hero Display (`h1`) | `--t-display` | `clamp(44px, 5.2vw, 84px)` | `430` | `1.00` | `-0.035em` | `text-wrap: balance` |
| Section Headline (`h2`) | `--t-h2` | `clamp(32px, 3.4vw, 54px)` | `430` | `1.06` | `-0.028em` | `max-width: 17ch`, `text-wrap: balance` |
| KPI Figure | `--t-kpi` | `clamp(44px, 4.6vw, 76px)` | `400` | `1.00` | `-0.035em` | `tabular-nums lining-nums` |
| Subheading (`h3`) | `--t-h3` | `24px` | `500` | `1.20` | `-0.015em` | Card / timeline / step titles |
| Lede Paragraph | `--t-lede` | `clamp(18px, 1.5vw, 21px)` | `400` | `1.40` | `-0.01em` | `max-width: 44ch`, `text-wrap: pretty` |
| Body Copy | `--t-body` | `15px` (`16px` at `>=1280px`) | `400` | `1.55` | `0` | `color: var(--ink-2)`, `max-width: 42ch` |
| UI Label / Control | `--t-label` | `13px` | `500` | `1.35` | `0` | Buttons, inputs, table cells, captions |
| Micro / Kicker / Meta | `--t-micro` | `11px` | `500` | `1.30` | `0.02em` (`0.06em` uppercase) | Masthead, kickers, uppercase labels, mono dates |

### Numeric Discipline
Apply `font-variant-numeric: lining-nums tabular-nums; font-feature-settings: "ss01" 0;` to every KPI, table numeric column, pager number, folio number, tooltip value, and SVG chart label.

---

## 4. Spacing, Layout Grid & Breakpoints

### 8pt Spacing Scale
```css
--s-1: 4px;   --s-2: 8px;   --s-3: 16px;  --s-4: 24px;
--s-5: 32px;  --s-6: 48px;  --s-7: 64px;  --s-8: 96px;
--s-9: 128px; --s-10: 192px;
```

### Editorial Spread Grid
- **Max container**: `1440px` centered with fluid outer margin `clamp(20px, 4vw, 64px)`.
- **Columns**: `12` equal columns (`repeat(12, minmax(0, 1fr))`), gutter `24px` (`16px` below `768px`).
- **Spreads (`.spread`)**: `min-height: 100svh`, top padding `96px` (`--s-8`), bottom padding `64px` (`--s-7`), separated by `1px solid var(--rule)`.
- **Two-Page Spine (`.spread--spined`)**: At `>= 1024px`, a `1px solid var(--rule)` vertical divider runs down `left: 50%` separating `.page-left` (`grid-column: 1 / 7`, `padding-right: 16px`) and `.page-right` (`grid-column: 7 / 13`, `padding-left: 16px`).
- **Two-Column Prose (`.body-cols`)**: 2 equal columns with `24px` gap on desktop/tablet, collapsing to 1 column at `<= 767px`.
- **Alternating Rhythm**: Alternate visual-left / text-right and text-left / visual-right across consecutive spreads; on `<= 1023px`, apply `.page-headline-first` (`order: -1`) so headlines precede charts.
- **Masked Line-Reveal Headlines**: Wrap headline lines in `.line > .line-inner`; under `IntersectionObserver` (`.is-in`), slide from `translateY(105%)` to `0` with `80ms` / `160ms` stagger (instant under reduced motion).
- **Scroll Progress**: A single passive scroll listener throttled with `requestAnimationFrame` updates the masthead progress bar; no per-component scroll listeners.

### Responsive Breakpoints
- `>= 1280px`: Full desktop (`--t-body: 16px`, masthead logotype visible).
- `1024px – 1279px`: Standard desktop two-page spined spreads.
- `768px – 1023px`: Stacked single-column spreads; compact masthead; sticky mid-scrollytelling.
- `<= 767px`: Mobile pager dropdown, 2-column KPI strip, sticky first columns in tables/heatmaps, touch-friendly `44px` button targets (`@media (pointer: coarse)`).
- `<= 479px`: Compact display/H2/KPI clamps (`34px` / `26px` / `34px`).

---

## 5. Core Component Patterns

### Fixed Top Masthead Band (`.band`)
- Fixed `40px` bar spanning full width in `var(--band)` with `var(--white)` ink.
- **Left**: folio number (`002`) and dynamic running section title.
- **Center (`>= 1280px`)**: compact inline logotype (`brand | Title Year`) separated by a `1px × 0.8em` vertical rule.
- **Right**: numbered pager (`01`–`10`) whose active number sits inside an animated `20px` inverted circle (`.pager-circle`, `translate3d` slide, inverted numeral in `var(--band)`); on `< 768px`, a `← Section 01 / 10 →` toggle opens a full-width `.pager-dropdown` grid menu. Followed by a right folio number, `1px` vertical hairline separator (`--band-hairline`), and outlined sharp-cornered `28px` action button (`.band-btn`, inverts fill on hover/active).
- Bottom edge features a `2px` scroll-progress indicator (`--band-progress`) scaled via `transform: scaleX(...)` in a `requestAnimationFrame`-throttled scroll loop.

### Editorial Dividers & Logotype
- **Strong rule (`.rule-strong`)**: `1px solid var(--ink)`, vertical margin `32px 0` (separates headline from body or header from data).
- **Light rule (`.rule-light`)**: `1px solid var(--rule)`, vertical margin `24px 0`.
- **Logotype**: Bold tightly tracked brand wordmark (`font-weight: 600; letter-spacing: -0.045em`) + `1px × 0.8em` vertical hairline rule + regular report title + tabular year.

### Segmented Controls & Filter Chips (`.seg-group`, `.seg-btn`, `.legend-chip`)
- Sharp `0px` radius, `32px` height (`44px` on coarse touch pointers), `1px solid var(--ink)` border with `-1px` overlap margins for crisp shared hairlines.
- **Default**: Transparent background, `var(--ink)` text.
- **Hover**: `var(--paper-raised)` fill.
- **Active (`aria-pressed="true"`)**: Inverted `var(--ink)` fill with `var(--paper)` text.
- **Inputs (`.text-input`)**: `32px` height, `1px solid var(--ink)`, `var(--paper-raised)` fill, `0px` radius.

### KPI Strip (`.hero-kpi-strip`)
- 4-column horizontal grid bordered top by `1px solid var(--ink)` and bottom by `1px solid var(--rule)`, with `1px solid var(--rule)` vertical cell dividers (collapses to 2×2 on mobile).
- Each cell pairs a large `--t-kpi` figure (`400` weight), a concise `--t-label` caption (`--ink-2`), and an optional `--violet-ink` delta note.

### Editorial Data Tables (`.data-table`)
- `border-collapse: collapse`, `13px` body cells, `11px` headers.
- `thead th`: `var(--paper-raised)` background, `1px solid var(--ink)` top and bottom borders, sortable button headers.
- `tbody td`: `1px solid var(--rule)` bottom border; row hover highlights with `var(--paper-raised)`.
- Numeric columns are right-aligned (`is-num`) with tabular lining numerals and optional inline `56px × 4px` micro-bars (`--neutral-data` track, `--violet` fill).

### Sharp Hover Tooltip (`#tt`)
- `background: var(--paper-raised)`, `border: 1px solid var(--ink)`, `border-radius: 0`, `padding: 8px 16px`, `max-width: 240px`.
- 3-tier hierarchy: `11px` category (`--ink-3`), `20px` tabular figure (`--ink`), `13px` supporting subtext (`--ink-2`).

### Slide-Over Drawer & Theme Control Panel (`dialog.theme-panel`)
- Right-anchored `400px` full-height (`100dvh`) `<dialog>`, `border-left: 1px solid var(--ink)`, `background: var(--paper-raised)`, `0px` radius, backdrop scrim (`--scrim`).
- Mirrors the `40px` `--band` header bar at the top and a `1px solid var(--ink)` sticky footer at the bottom.
- **Theme Control Panel**: radio options for all 7 themes, each with a pure-CSS `88px × 60px` miniature preview card (`.theme-swatch[data-swatch="<id>"]`) showing the band, text rule, 3 series bars, and 6-step tonal ramp.
- Theme changes persist to `localStorage['folio-theme']` (callers may customize storage key), update `<meta name="theme-color">` from computed `--band`, and dispatch `folio:themechange` with `{ theme }`.

### Global Keyboard Shortcuts
- `J` / `K`: jump to next / previous spread and focus its heading.
- `1`–`9`, `0`: jump directly to spreads `01`–`10`.
- `G`: toggle the fixed 12-column editorial debug grid overlay (opt-in developer affordance).
- `Escape`: dismiss tooltip, close mobile pager dropdown, or close native `<dialog>` surfaces.
- Shortcuts are ignored while typing into inputs, textareas, selects, or contenteditable elements; expose them through an opt-in hook/component for app use.

### Editorial Reveal & Scroll Utilities
- One-shot `IntersectionObserver` reveal (`threshold: 0.20`, `rootMargin: '0px 0px -10% 0px'`) adds `.is-in`; fires chart reveal animations and starts KPI count-ups (`cubic ease-out` via `requestAnimationFrame`, instant under reduced motion).
- Scroll-scrubbed visuals and the scroll-progress bar share one passive `requestAnimationFrame` scroll loop; `ResizeObserver` drives responsive SVG `viewBox` updates.
- Chart reveal/transition durations follow `--d-3` (`600ms`, `--ease-in-out`); masked headline reveals follow `--d-4` (`900ms`, `--ease-out`, `80ms` stagger).

### Chart & Layout Archetype Catalog
Select the archetypes that match the data (4–10 spreads); every chart sits in a chart host paired with a figure caption and data table.

| # | Archetype | Key Mechanics |
|---|---|---|
| **01** | Hero + Unit Matrix Chart + KPI Strip | One SVG `<rect>` per record; segmented dimension filter animates squares via `translate3d` with staggered diagonal delays; count-up KPIs. |
| **02** | 100% Stacked Bar + Sortable Summary Table | Horizontal `48px` stacked SVG bar with leader ticks (`>= 440px`) or compact chip legend (`< 440px`); paired sortable table with inline `56×4px` bar meters; row hover cross-highlights Chart 01. |
| **03** | Animated Dumbbell Comparison Chart | Baseline hollow circle (`fill: var(--paper)`, `stroke: var(--ink)`) vs latest filled dot (`var(--violet)`); line uses `--violet` for positive delta and `--vermilion` for negative; segmented sort (`By Latest` / `By Change` / `By Baseline`) animates rows via `translate3d`; stacks below `460px`. |
| **04** | Rotated-Numeral Vertical KPI Bars | 3 monumental vertical bars (`scaleY`) with `-90deg` `--t-numeral` percentages and dual-layer clip-path contrast inversion (`--on-violet`/`--on-vermilion`/`--on-magenta`); filter chips roll numerals and update lead stat. |
| **05** | Scroll-Scrubbed Line + Milestone Explorer | SVG line revealed by scroll (`stroke-dashoffset`); aligned milestone timeline on the same `xScale` with staggered vertical tiers; click/arrow-key updates detail panel; switches to tap list below `560px`. |
| **06** | Sticky Scrollytelling Stacked Columns | Right chart column sticks at `top: 72px`; narrative steps (`IntersectionObserver`) isolate series while muting others to `--neutral-data`; series toggles (min 1 active), `Absolute` vs `Share of total`, 45° hatch pattern for projected periods, hover crosshair with YoY deltas. |
| **07** | Full-Width Sortable Matrix Heatmap | Semantic `table[role="grid"]` with 6 tonal bins (`--violet-100..600`, text flips to `--white` at `>= 65`), sortable headers, crosshair dimming, threshold range input fading sub-threshold cells to `--neutral-data`, 2D arrow-key grid navigation (`Home`/`End`), sticky first column on mobile. |
| **08** | 10×10 Waffle Lattice + Diverging Likert Bars | Column-major bottom-left 100-cell SVG waffle with solid fill, 45° hatch, outlined cells + rolling rotated numeral callout; 5-point diverging Likert stack (`SD`, `D`, `N`, `A`, `SA`) centred on Neutral using `--vermilion`, `--vermilion-tint`, `--neutral-data`, `--violet-tint`, `--violet`; sort by original/agreement. |
| **09** | Multi-Shape Scatter Plot + Live OLS Regression | 5 categories encoded by colour **and** distinct geometry (`circle`, `square`, `triangle`, `diamond`, hollow ring); category chips, min-score slider, trend toggle; client-side OLS (`slope`, `intercept`, `R²`) updates dashed regression line and inline readouts; 2D spatial arrow-key navigation. |
| **10** | Scenario Summary + Searchable Index Table + CSV | Compact 3-bar rotated-numeral summary; full-width sticky-header table with `120ms` debounced search, region filter chips, sortable headers, inline bar meters, `96×24` SVG trend sparklines, empty-state reset, and UTF-8 CSV download of the active filtered/sorted rows. |

### Data Visualization Conventions
- **Palette order**: Series A (`--violet`), Series B (`--vermilion`), Series C (`--magenta`), Anchor (`--ink`), Neutral (`--neutral-data`).
- **Heatmap ramp**: 6 discrete cells (`--violet-100` to `--violet-600`) separated by `2px` gaps; below-threshold values mute to `--neutral-data`.
- **Signature rotated bars**: Full-height 3-column stage anchored to a `1.5px solid var(--ink)` baseline with oversized `-90deg` rotated numerals clipped to animate with the bar fill; dual-layer clip inverts numeral ink across the bar edge.
- **Figure captions (`.fig-caption`)**: Separated by `1px solid var(--rule)` above, pairing source metadata on the left with a sharp `32px` "Show data table" toggle button on the right for accessibility.
- **Data table sync**: Every visual figure pairs with a live-synced expandable semantic HTML table reflecting active filters/sorts; numbers use tabular lining numerals.
- **Chart accessibility**: SVG marks are keyboard reachable (`tabindex` roving, `aria-label` values, 2D arrow traversal where spatial); tooltip summaries announce via a shared polite `aria-live` region; `ResizeObserver` keeps SVGs responsive from `320px` to ultrawide with no horizontal overflow.
- **CSV export**: Formula-safe UTF-8 CSV of currently filtered/sorted rows (quote escapes, guard cells starting with `=`, `+`, `-`, `@`).

---

## 6. Motion, Accessibility & Interaction Guidelines

### Easing & Duration Tokens
```css
--ease-out: cubic-bezier(0.2, 0, 0, 1);       /* Reveal entrances, drawer open */
--ease-in-out: cubic-bezier(0.7, 0, 0.2, 1);  /* Chart morphs, bar transitions, drawer close */
--ease-std: cubic-bezier(0.4, 0, 0.2, 1);     /* Hover, color/theme crossfade, tooltips */

--d-1: 120ms;  /* Micro interactions, hovers, tooltips */
--d-2: 240ms;  /* Pager slide, step state changes */
--d-3: 600ms;  /* Chart bar/unit transitions */
--d-4: 900ms;  /* Masked display headline line reveals (80ms stagger) */
--d-5: 1200ms; /* Extended narrative animations */
```

### Accessibility Rules
- **Focus Ring**: `outline: 2px solid var(--violet-ink); outline-offset: 2px;` on paper (`2px solid var(--white)` inside `--band`).
- **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, disable smooth scrolling, view transitions, masked line transforms, count-ups, and scroll scrubbing; clamp all remaining state transitions to `<= 120ms` and render final states immediately.
- **Theme Persistence & Zero-FOUC**: Apply `data-theme` synchronously via an inline `<head>` script reading `localStorage` before first paint, and smooth-crossfade theme changes (`400ms`) via View Transitions API or a temporary `.theme-fading` class.
- **Keyboard & Live Regions**: Header pager, theme dialog (native focus trap + Escape), segmented controls, rotated bars, timeline milestones, heatmap grid, and scatter points are keyboard operable with visible focus; tooltip and selection changes announce via a shared polite `aria-live` region.
- **Responsive Charts**: Every SVG chart attaches a `ResizeObserver`, applies compact adaptations (`< 460px` / `< 560px` / `< 768px`), and keeps page `overflow-x: clip`.
