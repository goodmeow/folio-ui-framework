# Folio UI Framework — Build, Packaging & Docs Implementation Plan (Plan 5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `folio-ui-framework` a built, verified, publish-ready package (ESM + type declarations + `styles.css`/`tokens.css`/`base.css`), add the Vite docs/playground app with live 7-theme switcher and component pages, ship attribution notices, and smoke-test consumption from `/home/ubuntu/landing`.

**Architecture:** Vite library mode builds ESM from `src/index.ts` with React external; a small Node script composes CSS exports; `tsc -p tsconfig.build.json` emits declarations. `scripts/verify-build.mjs` asserts export-map targets, CSS contents, and runtime imports. `apps/docs` is a Vite React TS workspace app dogfooding Folio components. Landing smoke happens on an isolated git branch/worktree.

**Tech Stack:** Vite 7, React 18, TypeScript strict, Node 24, npm workspaces; existing Vitest suite.

**Spec:** [`docs/superpowers/specs/2026-12-25-folio-react-framework-design.md`](../specs/2026-12-25-folio-react-framework-design.md) · **Design authority:** [`Design.md`](../../../Design.md)

Builds on Plans 1–4 in `/mnt/data/folio`.

## Global Constraints

- `Design.md` sole visual authority; exact tokens/themes/typography/motion; 7 WCAG AA themes; zero-FOUC; reduced motion; sharp corners; no shadows/glass.
- ESM-only package `folio-ui-framework`; exports map `.`, `./styles.css`, `./tokens.css`, `./base.css`; `peerDependencies` react/react-dom `>=18.3.0 <20`; no runtime deps.
- CSS class prefix `folio-`; `.folio-` classes scoped; `base.css` opt-in global page styles; `styles.css` = tokens + components + charts (never base global page styling).
- No `dangerouslySetInnerHTML` in library components; docs `index.html` zero-FOUC script reads `localStorage['folio-theme']` and is strictly allowlisted.
- All UI copy/docs/tests/comments English.
- Attribution: `THIRD_PARTY_NOTICES.md` credits Google AI Studio "Interactive Data Dashboard" template and Brunno Orpinelli's MIT-licensed `folio-editorial-dashboard` skill.
- Commit after every task by explicit paths on the plan branch; never main; never touch landing's existing uncommitted deploy files.

## Review Focus

1. Package exports map resolves every target file after build; `dist/index.js` imports cleanly in Node with React external and exports every public API; declarations exist (`Task 1`).
2. CSS export contents are correct: `styles.css` includes tokens + components + charts rules (scoped, no base body global), `tokens.css` tokens-only, `base.css` opt-in global body/focus/reduced-motion (`Task 1`).
3. Docs `index.html` zero-FOUC script only allowlists 7 theme ids, safely catches storage errors, and sets initial `data-theme` before first paint; no offline-incompatible hard requirement (`Task 2`).
4. Docs app dogfoods Folio components with live `ThemePanel` switching all 7 themes, navigation across every component page, and no build-time type errors (`Task 2`).
5. Landing consumption smoke does not disturb existing uncommitted work, builds with strict TS, and confirms real import of component + CSS (`Task 3`).

---

### Task 1: Library Build, Exports Verification, README & Notices

**Files:**
- Create: `packages/folio-ui-framework/vite.config.ts`
- Create: `packages/folio-ui-framework/tsconfig.build.json`
- Create: `packages/folio-ui-framework/scripts/build-css.mjs`
- Create: `packages/folio-ui-framework/scripts/verify-build.mjs`
- Modify: `packages/folio-ui-framework/package.json` (scripts `build`, `verify:build`, `prepack`)
- Modify: `/mnt/data/folio/package.json` (root scripts `build`, `verify:build`, `docs:build` reserved)
- Test: `packages/folio-ui-framework/tests/package-config.test.ts`
- Create: `/mnt/data/folio/README.md`
- Create: `/mnt/data/folio/THIRD_PARTY_NOTICES.md`

**Interfaces:**
- `vite.config.ts`: `defineConfig({ plugins: [react()], build: { lib: { entry: resolve(__dirname, 'src/index.ts'), formats: ['es'], fileName: 'index' }, rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] }, emptyOutDir: true } })`; use `fileURLToPath(new URL('.', import.meta.url))` (ESM config).
- `scripts/build-css.mjs`: reads `src/styles/{tokens,components,charts,base}.css`; writes `dist/tokens.css` (tokens verbatim), `dist/base.css` (base verbatim), `dist/styles.css` (`tokens.css + "\n" + components.css + "\n" + charts.css`); creates `dist` if missing; fails with non-zero if any source missing.
- `scripts/verify-build.mjs`: uses `node:fs` to assert `dist/index.js`, `dist/index.d.ts`, `dist/styles.css`, `dist/tokens.css`, `dist/base.css` exist; parses package.json `exports` and verifies every string path target exists; reads CSS asserts `styles.css` contains `:root[data-theme="night-edition"]`, `.folio-btn`, `.folio-data-table`, `.folio-rot-bars`, `.folio-band`, excludes `body {` global base rule; `base.css` contains `body {`, `:focus-visible`, `prefers-reduced-motion`; then `await import('../dist/index.js')` and asserts named exports include all public APIs implemented across Plans 1–4 (`FOLIO_THEMES`, `applyTheme`, `ThemeProvider`, `useTheme`, `Spread`, `Button`, `Segmented`, `TextInput`, `Badge`, `Tooltip`, `Dialog`, `Drawer`, `ThemePanel`, `MastheadBand`, `KpiStrip`, `GridOverlay`, `DataTable`, `DataIndexTable`, `toCsv`, `ChartFigure`, `UnitMatrix`, `StackedBarChart`, `DumbbellChart`, `RotatedBarsStage`, `Heatmap`, `WaffleLattice`, `LikertBars`, `ScrollLineChart`, `ScrollyStackedColumns`, `ScatterPlot`, `useEditorialShortcuts`, `announce`, `useReveal`, `useCountUp`, `useScrollProgress`). Prints `verify-build OK` and exits 0; failures print missing items and exit 1.
- `tsconfig.build.json`: extends `./tsconfig.json`, `compilerOptions: { noEmit: false, declaration: true, emitDeclarationOnly: true, outDir: "dist", rootDir: "src" }`, `include: ["src"]`, `exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "tests"]`.
- Package scripts: `"build": "vite build && node scripts/build-css.mjs && tsc -p tsconfig.build.json"`, `"verify:build": "node scripts/verify-build.mjs"`, `"prepack": "npm run build"`.
- Root scripts add `"build": "npm run build -w folio-ui-framework"`, `"verify:build": "npm run verify:build -w folio-ui-framework"`.

- [ ] **Step 1: Write failing config test** `tests/package-config.test.ts` reading package.json/root package.json asserting scripts include `build`, `verify:build`, `prepack`, exports keys `.`/`./styles.css`/`./tokens.css`/`./base.css` point under `./dist/`, no runtime `dependencies` field (or empty), peerDependencies react/react-dom ranges `>=18.3.0 <20`. Run → FAIL (scripts missing).
- [ ] **Step 2: Add configs/scripts/package scripts, README.md, THIRD_PARTY_NOTICES.md.** README covers: what Folio UI Framework is, install/requirements (React 18.3+, Vite), quickstart imports (`folio-ui-framework`, `folio-ui-framework/styles.css`, optional `base.css`), `ThemeProvider` + `getThemeInitScript` zero-FOUC snippet, 7 themes, component catalog by group, local dev commands (`npm test`, `npm run typecheck`, `npm run build`, `npm run verify:build`, `npm run docs:build`), attribution/MIT note. THIRD_PARTY_NOTICES.md includes Google AI Studio Interactive Data Dashboard template credit + Brunno Orpinelli `brunnoorpinelli/folio-editorial-dashboard` MIT copyright notice (Copyright (c) 2026 Brunno Orpinelli) and MIT license text or link.
- [ ] **Step 3: Run build + verify + tests/typecheck.** Run `npm run build`, `npm run verify:build`, `npm test`, `npm run typecheck` → all PASS. If declaration emit includes test files, fix `tsconfig.build.json` excludes. `verify-build.mjs` must pass from package dir (`process.cwd()` is package dir when run via `npm run -w`). Fix export gaps by exporting missing symbols from `src/index.ts` only if genuinely public per spec.
- [ ] **Step 4: Commit**

```bash
git add -- packages/folio-ui-framework/vite.config.ts packages/folio-ui-framework/tsconfig.build.json packages/folio-ui-framework/scripts/build-css.mjs packages/folio-ui-framework/scripts/verify-build.mjs packages/folio-ui-framework/package.json packages/folio-ui-framework/tests/package-config.test.ts package.json README.md THIRD_PARTY_NOTICES.md
git commit -m "chore(packaging): build ESM library with CSS exports and verification"
```

---

### Task 2: Vite Docs / Playground App

**Files:**
- Create: `apps/docs/package.json`, `apps/docs/vite.config.ts`, `apps/docs/tsconfig.json`, `apps/docs/index.html`
- Create: `apps/docs/src/main.tsx`, `apps/docs/src/App.tsx`, `apps/docs/src/pages.tsx`, `apps/docs/src/demos.tsx`, `apps/docs/src/docs.css`
- Modify: `/mnt/data/folio/package.json` (`"docs:build": "npm run build && npm run build -w folio-ui-framework-docs"`, `"docs:dev": "npm run build && npm run dev -w folio-ui-framework-docs"`)
- Test: `packages/folio-ui-framework/tests/docs-config.test.ts`

**Interfaces:**
- `apps/docs/package.json`: name `folio-ui-framework-docs`, private, type module; scripts `dev`, `build` (`tsc --noEmit && vite build`), `preview`; dependencies `folio-ui-framework: "0.1.0"`, react/react-dom `^18.3.1`; devDeps `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. Workspace resolution via root `workspaces`.
- `apps/docs/index.html`: include `<meta name="theme-color" content="#6C50F6">`, Geist/Geist Mono Google Fonts links, and a synchronous inline theme-init script (same logic as `getThemeInitScript()`: allowlist 7 ids, read `localStorage['folio-theme']` in try/catch, fallback `prefers-color-scheme: dark` → `night-edition` else `lavender-press`, set `document.documentElement.dataset.theme`), then `<div id="root">` and `<script type="module" src="/src/main.tsx">`.
- `App.tsx`: wraps content in `ThemeProvider`; uses `Spread`, `MastheadBand` (folio `001`, title `Folio UI Framework`, logo `folio | Docs`, sections for page groups, action `Themes` opens `ThemePanel`), `Page`/`BodyColumns`/`Rule`; left sidebar navigation listing every component page; content area renders current page.
- Page registry (`pages.tsx`): ids/titles for all public components + Overview: `overview`, `theme`, `button`, `segmented`, `text-input`, `badge`, `tooltip`, `dialog`, `drawer`, `theme-panel`, `masthead-band`, `kpi-strip`, `grid-overlay`, `data-table`, `data-index-table`, `chart-figure`, `unit-matrix`, `stacked-bar-chart`, `dumbbell-chart`, `rotated-bars-stage`, `heatmap`, `waffle-lattice`, `likert-bars`, `scroll-line-chart`, `scrolly-stacked-columns`, `scatter-plot`. Each page renders title, short description, live demo from `demos.tsx`, usage snippet `<pre>`, and accessibility note. Every demo uses real `folio-ui-framework` imports and only Folio components for UI.
- `demos.tsx`: functional live demos for each component (Buttons variants/loading; Segmented; TextInput; Badge variants; Tooltip trigger; Dialog/Drawer open buttons; ThemePanel; MastheadBand; KpiStrip; GridOverlay visible toggle; DataTable sample; DataIndexTable with filters/search/sparklines/CSV; ChartFigure; all charts with small sample datasets including Heatmap 2D nav, Waffle, Likert, ScrollLine milestones, Scrolly steps, Scatter OLS). No external UI libraries; type-safe TSX.
- `docs.css`: docs-only layout classes prefixed `.folio-docs-` using tokens; sidebar sticky; responsive; no shadows/non-zero radius; import `folio-ui-framework/styles.css` and `folio-ui-framework/base.css` in `main.tsx`.
- `tests/docs-config.test.ts`: reads `apps/docs/index.html` (inline allowlist script contains all 7 ids, `folio-theme`, `prefers-color-scheme: dark`, `night-edition`, `lavender-press`; no hardcoded remote script); reads `pages.tsx` contains every page id; reads `apps/docs/package.json` name/scripts; ensures docs source does not import `antd`/`@antd`/`@heroui`.

- [ ] **Step 1: Write failing docs config test.** Run → FAIL files missing.
- [ ] **Step 2: Implement docs app + root scripts.** Ensure `npm install` picks up new workspace (run `npm install` from root to link workspace and update lockfile). Build order: library dist must exist for docs imports; root `docs:build` builds library first; docs `vite.config.ts` standard react plugin, `build.outDir = 'dist'`. TypeScript strict; `tsconfig.json` `noEmit: true`, jsx react-jsx, moduleResolution Bundler, include src, types vite/client.
- [ ] **Step 3: Run `npm test`, `npm run typecheck`, `npm run build`, `npm run verify:build`, `npm run docs:build` → PASS.** Ensure docs build output `apps/docs/dist/index.html` exists and includes built assets.
- [ ] **Step 4: Commit**

```bash
git add -- apps/docs package.json package-lock.json packages/folio-ui-framework/tests/docs-config.test.ts
git commit -m "docs(app): add Vite Folio docs and playground"
```

---

### Task 3: Landing Repo Consumption Smoke (`/home/ubuntu/landing`)

**Files (in `/home/ubuntu/landing`, isolated branch/worktree; do not touch existing uncommitted deploy files):**
- Create: `src/pages/folio-demo.tsx` (or equivalent demo route/component using real imports)
- Modify: `package.json` + lockfile to add local `folio-ui-framework` dependency
- Modify: `src/App.tsx` (add route) and/or a low-risk existing component to render `ThemeProvider` + Folio components
- Maybe create: `src/pages/folio-demo.test.tsx` if feasible (or rely on build)

**Interfaces:**
- Consumes package built from `/mnt/data/folio`: install via `npm install --save file:/mnt/data/folio/packages/folio-ui-framework` (or `npm pack` tarball) on an isolated branch/worktree created from landing HEAD (preserving dirty deploy changes in original checkout).
- Demo page uses `ThemeProvider`, `Button`, `Segmented`, `Badge`, `KpiStrip`, `DataTable`, `ThemePanel`/theme switcher, imports `folio-ui-framework/styles.css` and `base.css`; wraps in landing's router; no HeroUI needed for this page (existing app deps may remain).
- Verify: `npm run build` (tsc + vite) and existing `npm test` pass on the isolated branch/worktree; commit only Folio integration files with message `feat: try folio-ui-framework demo route`; report branch/worktree path so user can inspect/merge.

- [ ] **Step 1: Create isolated landing worktree/branch** (e.g., `git -C /home/ubuntu/landing worktree add /tmp/landing-folio-try -b folio-ui-framework-try HEAD`) without touching dirty working tree.
- [ ] **Step 2: Install local package and implement demo route/page with zero-FOUC or ThemeProvider + Folio components.** Note landing uses Tailwind v4 globals; ensure Folio CSS imported in demo entry/module and does not break existing routes; route `/folio-demo` in `App.tsx`.
- [ ] **Step 3: Run `npm run build` and `npm test` in worktree; fix TS/import issues.** Expected: build and tests pass; demo route code compiles against `folio-ui-framework` types.
- [ ] **Step 4: Commit in landing worktree** and report commit SHA/branch/path.

---

## Self-Review

- **Spec coverage:** Milestone 7 (docs app + package verification) covered by Tasks 1–2; attribution notices + README; landing smoke satisfies user's "coba di repo landing/" request (Task 3).
- **Step scan:** exact files, configs, interfaces, test assertions, commands, commit steps; no TBD.
- **Type consistency:** exports map paths match build outputs (`index.js`, `index.d.ts`, `styles.css`, `tokens.css`, `base.css`); verify list matches public API names from Plans 1–4.
- **Review Focus:** all 5 lines mapped to tests/checks in Tasks 1–3.
- **Proportion:** plan gives config targets/tests, not implementation transcripts.
