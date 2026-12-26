# Contributing to Folio UI Framework

Thanks for helping improve `@goodmeow-prj/folio-ui-prj`. This repository is a small
npm-workspace monorepo: the library lives in `packages/ui` and the public
docs/playground app lives in `apps/docs`.

## Requirements

- Node.js `>=20.19.0` (tested on Node 24; see `.nvmrc`)
- npm (workspaces; `npm ci` installs everything from the repo root)
- Git

No other global tooling is required.

## Setup

```bash
git clone git@github.com:goodmeow/folio-ui.git
cd folio-ui
npm ci
npm test
```

## Commands

Run from the repository root:

| Command | Purpose |
| --- | --- |
| `npm test` | Full Vitest suite (components, charts, WCAG contrast, CSS/token, docs/package config, hygiene) |
| `npm run typecheck` | Strict TypeScript check for the library |
| `npm run build` | Build ESM library, CSS exports, and type declarations into `packages/ui/dist` |
| `npm run verify:build` | Verify export map, CSS exports, package files, and runtime imports (run `npm run build` first) |
| `npm run docs:dev` | Build the library then start the Vite docs/playground dev server |
| `npm run docs:build` | Production build of the docs app |
| `npm run sanitize` | Scan tracked files for local absolute paths/secrets |
| `npm run version:check` | Verify `VERSION`, package manifests (including the docs dependency on `@goodmeow-prj/folio-ui-prj`), lockfile, and `CHANGELOG.md` stay in sync |

Before opening a PR, run:

```bash
npm test && npm run typecheck && npm run build && npm run verify:build && npm run docs:build && npm run sanitize && npm run version:check
```

## Repository layout

```text
packages/ui/                 # Library package (npm name: @goodmeow-prj/folio-ui-prj)
  src/components/            # Layout, primitives, overlays, tables, shell
  src/charts/                # chart-math, ChartFigure, 10 SVG/HTML chart archetypes
  src/theme/                 # Theme runtime, ThemeProvider, zero-FOUC init
  src/hooks/                 # Reveal, count-up, scroll progress, shortcuts, chart width
  src/styles/                # tokens.css, components.css, charts.css, base.css
  src/utils/                 # cx, contrast, CSV, announce
  tests/                     # Cross-cutting CSS/contrast/config/hygiene tests
  scripts/                   # build-css.mjs and verify-build.mjs
apps/docs/                   # Vite React docs/playground (26 component pages)
scripts/                     # Repo hygiene: sanitize and version check/bump
```

## How to make changes

1. **Open an issue or discussion first** for larger features or API changes so
   the direction can be agreed before implementation.
2. **Create a branch** from `main` with a short descriptive name, for example
   `feat/calendar-component` or `fix/tooltip-viewport`.
3. **Work test-first** for behavior changes: add a focused test that fails,
   implement the minimal change, then verify it passes.
4. **Keep the library dependency-free**: React and ReactDOM remain peer
   dependencies; do not add runtime dependencies without prior agreement.
5. **Update documentation for public API changes**:
   - add/update the page in `apps/docs/src/pages.tsx`
   - add/update its live demo in `apps/docs/src/demos.tsx`
   - add/update its props metadata in `apps/docs/src/page-props.ts`
6. **Run the full pre-PR command list above** and keep test output clean.
7. **Commit** with a clear imperative message (for example
   `feat(button): add loading state`) and open a pull request using the
   repository template.

## Design and code conventions

- The visual source of truth is the Folio design system: tokens live in
  `packages/ui/src/styles/tokens.css` and docs/README describe usage.
- Sharp `0px` corners, `1px` hairlines, no shadows or glassmorphism; only the
  active pager dot and half-moon theme glyph may be circular.
- Use CSS custom properties (`var(--...)`) only; never hardcode colors in
  components or JS. Component classes use the `folio-` prefix.
- Keep `styles.css` scoped to `.folio-` components; global page typography,
  focus ring, and reduced-motion rules belong in opt-in `base.css`.
- Theme ids are allowlisted to the 7 built-in themes; invalid values fall back
  to `lavender-press`. Storage access is try/catch guarded.
- Components are typed React 18 functions, accept `className`, forward refs
  where a native element exists, spread native HTML attributes, and wire
  accessible names/ARIA. Overlays use native `<dialog>`; never use
  `dangerouslySetInnerHTML`.
- Charts use custom SVG/HTML only, token-only colors, keyboard navigation,
  `aria-live` announcements, guarded `ResizeObserver`, and must handle empty,
  zero, negative, and non-finite data without rendering `NaN`/`Infinity`.
- CSV exports must remain formula-safe and reflect only the visible
  filtered/sorted rows.
- All code, tests, comments, docs, and UI copy are in English.
- See `AGENTS.md` for a deeper agent-oriented guide to the same invariants.

## Consumer integration notes

- Folio CSS is unlayered. When changing CSS constants or theme tokens, keep the
  README guidance in sync: Tailwind v4 users can import
  `@goodmeow-prj/folio-ui-prj/styles.css` with `layer(folio)` before `utilities`, and
  unprefixed `--font-sans`, `--font-mono`, `--ease-out`, and `--ease-in-out`
  can collide with Tailwind v4 theme variables. Do not suggest importing
  `base.css` when the host owns global typography.
- One system owns `document.documentElement.dataset.theme`. Folio theme ids
  map to host class-based dark mode (`.dark`/`color-scheme`) through
  `useTheme()`, never a second independent theme writer.
- Keep the root `README.md` and `packages/ui/README.md` public export lists,
  theme guidance, and integration notes in sync; the package README ships to
  npm.

## Security and repo hygiene

- Never commit secrets, tokens, `.env` files, private keys, or machine-specific
  absolute paths. Run `npm run sanitize` before pushing.
- Do not commit generated output (`node_modules/`, `dist/`, coverage, tarballs).
- Report security issues privately to the maintainer instead of opening a
  public issue with exploit details.

## License

This project is licensed under the GNU General Public License v3.0
(`GPL-3.0-only`). By contributing, you agree that your contributions are
provided under the same license. Keep the Google AI Studio attribution in
`THIRD_PARTY_NOTICES.md` intact.
