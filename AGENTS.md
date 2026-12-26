# AGENTS.md

Guidance for AI agents working in the Folio UI Framework repository.

## What this is

`@goodmeow-prj/folio-ui-prj` is a standalone, reusable React 18 + Vite + TypeScript
component framework implementing the **Folio** editorial design system. It ships 7 WCAG 2.2 AA themes, layout primitives, overlays,
data tables, 10 accessible SVG/HTML chart archetypes, a docs/playground app,
and a publish-ready ESM package.

```
folio/
├── packages/ui/   # Library package (name: @goodmeow-prj/folio-ui-prj)
│   ├── src/
│   │   ├── theme/                 # tokens runtime, ThemeProvider, zero-FOUC init
│   │   ├── components/            # layout, primitives, overlays, tables, shell
│   │   ├── charts/                # chart-math + 10 chart archetypes + ChartFigure
│   │   ├── hooks/                 # reveal, count-up, scroll, shortcuts, chart width
│   │   ├── styles/                # tokens.css, components.css, charts.css, base.css
│   │   └── utils/                 # cx, contrast, csv, announce
│   ├── tests/                     # cross-cutting CSS/contrast/docs/package tests
│   └── scripts/                   # build-css.mjs, verify-build.mjs
├── apps/docs/                     # Vite docs/playground (26 component pages)
├── scripts/                       # repo hygiene: sanitize, version check/bump
├── CHANGELOG.md                   # Keep a Changelog format
├── VERSION                        # Synchronized semver source of truth
├── README.md
└── THIRD_PARTY_NOTICES.md
```

## Commands

Run from the repository root:

```bash
npm install
npm test               # Vitest + Testing Library + CSS/contrast/config tests
npm run typecheck      # strict TypeScript (library)
npm run build          # Vite ESM lib + CSS composition + declarations
npm run verify:build   # export map, CSS contents, runtime import check
npm run docs:build     # build library then docs app (strict tsc + Vite)
npm run docs:dev       # build library then start docs dev server
npm run sanitize       # scan tracked files for local paths/secrets
npm run version:check  # VERSION <-> package manifests <-> lockfile <-> CHANGELOG
npm run version:bump -- 0.2.0
```

`verify:build` requires `npm run build` first. `npm pack --dry-run -w
@goodmeow-prj/folio-ui-prj` verifies tarball contents (dist, README, notices).

## Conventions

- **Design authority:** the Folio design tokens in
  `packages/ui/src/styles/tokens.css` are binding. Exact token hex values, type
  scale, spacing, easing/duration tokens, 7 theme ids, `0px` corners, `1px`
  hairlines, no shadows/glassmorphism. Only exceptions: active pager dot and
  half-moon glyph (`50%` circle).
- **Theme scope:** document-level only (`document.documentElement.dataset.theme`);
  no subtree theming API. Theme ids are allowlisted; invalid values fall back
  to `lavender-press`. `localStorage` access is try/catch guarded.
- **CSS:** class prefix `folio-`; token-only colors (`var(--...)`), never
  hardcoded hex in components/JS. `styles.css` = tokens + component + chart CSS
  (no global page styling); `base.css` is opt-in global page typography,
  focus ring, and reduced-motion rules.
- **Components:** React 18 function components with TypeScript strict types;
  accept `className`, forward refs where a native element exists, spread
  native HTML attributes, and wire accessible names/ARIA. Native `<dialog>`
  for overlays; no `dangerouslySetInnerHTML`.
- **Charts:** custom SVG/HTML only (no charting libraries); palette order
  `--violet`, `--vermilion`, `--magenta`, `--ink`, `--neutral-data`; 6-step
  `--violet-100..600` ramp; every figure pairs with `ChartFigure` caption +
  "Show data table" toggle; keyboard/roving-tabindex navigation and polite
  announcements; `useChartWidth` guarded `ResizeObserver` with static
  fallback; empty/non-finite data must never render `NaN`/`Infinity`.
- **CSV:** formula-safe (`=`, `+`, `-`, `@`, tab, CR neutralized), proper
  quoting, UTF-8 BOM in `downloadCsv`, exports exactly visible filtered/sorted
  rows.
- **Tests:** co-located `*.test.ts(x)` with Testing Library/user-event, plus
  cross-cutting tests in `packages/ui/tests/` (7-theme WCAG
  contrast, chart contrast, CSS token/radius/shadow checks, exports, package
  config, docs config, repo hygiene). TDD for behavior changes. Keep test
  output pristine.
- **Docs app:** dogfoods the built package via workspace (`@goodmeow-prj/folio-ui-prj`);
  zero-FOUC inline script in `index.html` must match `getThemeInitScript()`.
  Every page includes live demo, usage snippet, props summary, accessibility
  note.
- **Consumer integration:** keep root and `packages/ui/README.md` in sync
  (exports, theme runtime behavior, integration guidance). Document Folio CSS
  as unlayered (Tailwind v4 recipe using `layer(folio)` before `utilities`,
  colliding `--font-sans`/`--font-mono`/`--ease-out`/`--ease-in-out`, optional
  `base.css`) and single-owner theme guidance (`dataset.theme` ids bridged to
  host `.dark`/`color-scheme` via `useTheme()`).
- **Language:** all code, UI copy, docs, comments, commits in English.
- **Dependencies:** library has zero runtime dependencies; React/ReactDOM are
  peers (`>=18.3.0 <20`). Dev tooling only in devDependencies.

## Versioning & Release

- License: `GPL-3.0-only` (see `LICENSE`); keep `"license": "GPL-3.0-only"` in
  workspace `package.json` manifests and preserve the Google AI Studio
  attribution in `THIRD_PARTY_NOTICES.md`.
- `VERSION` is the source of truth (`MAJOR.MINOR.PATCH`, SemVer). Root,
  library, and docs `package.json` versions, the docs dependency
  `@goodmeow-prj/folio-ui-prj`, and `package-lock.json` workspace entries stay in sync.
- `npm run version:bump -- <semver>` updates all version fields; add the
  matching `## [<version>]` section to `CHANGELOG.md`, then run
  `npm run version:check`.
- Before publishing: `npm test && npm run typecheck && npm run build &&
  npm run verify:build && npm run docs:build && npm run sanitize &&
  npm run version:check`, then `npm pack --dry-run -w @goodmeow-prj/folio-ui-prj`.
- Package `files` must include `dist`, `README.md`, and
  `THIRD_PARTY_NOTICES.md` (attribution for the Google AI Studio "Interactive
  Data Dashboard" template).

## Security & Repo Hygiene

- Never commit secrets, tokens, `.env` files, private keys, or local absolute
  paths. `npm run sanitize` scans tracked files; run it before commit/release.
- Generated output (`node_modules/`, `dist/`, `coverage/`, `.superpowers/`,
  tarballs, logs) is ignored by `.gitignore`; don't force-add it.
- Use temporary paths or repo-relative paths in docs/tests, not machine paths.
- Data URL/formula safety (`toCsv`, `escapeCsvCell`) and theme id allowlists
  are security invariants; don't relax them.

## Workflow

- Non-trivial changes: brainstorm → local spec/plan (ignored scratch) → TDD
  execution → review.
- Keep changes scoped; update spec/plan/docs when behavior or public API
  changes. Commit by explicit paths with imperative messages.
- Definition of done: tests, typecheck, build, verify:build, docs:build, and
  sanitize pass; docs/props updated for public API changes; no new runtime
  dependencies; no visual/a11y regressions against the Folio design tokens.
