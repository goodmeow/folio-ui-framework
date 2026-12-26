import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { getThemeInitScript } from '../src/index'

function fromTestDir(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

const repoRoot = fromTestDir('../../..')
const docsRoot = resolve(repoRoot, 'apps/docs')

const THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
] as const

const PAGE_IDS = [
  'overview',
  'theme',
  'button',
  'segmented',
  'text-input',
  'badge',
  'tooltip',
  'dialog',
  'drawer',
  'theme-panel',
  'masthead-band',
  'kpi-strip',
  'grid-overlay',
  'data-table',
  'data-index-table',
  'chart-figure',
  'unit-matrix',
  'stacked-bar-chart',
  'dumbbell-chart',
  'rotated-bars-stage',
  'heatmap',
  'waffle-lattice',
  'likert-bars',
  'scroll-line-chart',
  'scrolly-stacked-columns',
  'scatter-plot',
  'rating-scale',
  'status-cell',
  'variance-table',
  'bullet-chart',
  'waterfall-chart',
  'line-chart',
  'grouped-bar-chart',
  'risk-matrix',
] as const

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

function sourceFiles(directory: string): string[] {
  if (!existsSync(directory)) return []
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = join(directory, entry)
    if (statSync(fullPath).isDirectory()) return sourceFiles(fullPath)
    return /\.(ts|tsx|css)$/.test(fullPath) ? [fullPath] : []
  })
}

describe('docs app configuration', () => {
  it('index.html sets theme-color, Geist fonts, and the zero-FOUC theme script', () => {
    const html = read('apps/docs/index.html')

    expect(html).toMatch(/<meta\s+name="theme-color"\s+content="#6C50F6"\s*\/?>/)
    expect(html).toContain('fonts.googleapis.com')
    expect(html).toContain('Geist+Mono')

    const scriptTags = [...html.matchAll(/<script\b([^>]*)>/g)]
    const inlineScript = scriptTags.find(
      (match) => !/\bsrc\s*=/.test(match[1] ?? ''),
    )
    expect(inlineScript, 'inline theme init script').toBeDefined()

    const remoteScripts = scriptTags
      .map((match) => /\bsrc\s*=\s*["']([^"']+)["']/.exec(match[1] ?? '')?.[1])
      .filter((src): src is string => Boolean(src) && !src!.startsWith('/src/'))
    expect(remoteScripts).toEqual([])

    const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(html)
    expect(scriptMatch, 'inline script body').not.toBeNull()
    const script = scriptMatch?.[1] ?? ''

    for (const themeId of THEME_IDS) {
      expect(script).toContain(themeId)
    }
    expect(script).toContain('folio-theme')
    expect(script).toContain('prefers-color-scheme: dark')
    expect(script).toContain('night-edition')
    expect(script).toContain('lavender-press')
    expect(script).toContain('localStorage')
    expect(script).toContain('try')
    expect(script).toContain('catch')
    expect(script).toContain('dataset.theme')
    expect(script.trim()).toBe(getThemeInitScript())

    expect(html.indexOf('localStorage')).toBeLessThan(html.indexOf('<div id="root"'))
    expect(html).toContain('<script type="module" src="/src/main.tsx">')
  })

  it('page registry and demos cover every page id', () => {
    const source = read('apps/docs/src/pages.tsx')
    const propsSource = read('apps/docs/src/page-props.ts')
    const demosSource = read('apps/docs/src/demos.tsx')

    for (const pageId of PAGE_IDS) {
      expect(source, `missing page id: ${pageId}`).toMatch(
        new RegExp(`['"]${pageId}['"]`),
      )
      const escaped = pageId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      expect(propsSource, `missing props metadata: ${pageId}`).toMatch(
        new RegExp(`(?:['"]${escaped}['"]|\\b${escaped})\\s*:\\s*\\[`),
      )
    }

    expect(source).toContain('export type PageId = (typeof PAGE_LIST)[number][\'id\']')
    expect(demosSource).toContain('satisfies Record<PageId, ComponentType>')

    const entriesMatch =
      /const DEMO_ENTRIES = \{([\s\S]*?)\}\s*satisfies Record<PageId, ComponentType>/.exec(
        demosSource,
      )
    expect(entriesMatch, 'DEMO_ENTRIES block').not.toBeNull()
    const demoKeys = [
      ...(entriesMatch?.[1] ?? '').matchAll(
        /^\s{2}(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*)):/gm,
      ),
    ].map((match) => match[1] ?? match[2] ?? match[3])
    expect(demoKeys.sort()).toEqual([...PAGE_IDS].sort())
  })

  it('wraps every chart demo in ChartFigure with caption, source, and data table', () => {
    const demosSource = read('apps/docs/src/demos.tsx')
    const chartDemos = [
      'ChartFigureDemo',
      'UnitMatrixDemo',
      'StackedBarChartDemo',
      'DumbbellChartDemo',
      'RotatedBarsStageDemo',
      'HeatmapDemo',
      'WaffleLatticeDemo',
      'LikertBarsDemo',
      'ScrollLineChartDemo',
      'ScrollyStackedColumnsDemo',
      'ScatterPlotDemo',
      'BulletChartDemo',
      'WaterfallChartDemo',
      'LineChartDemo',
      'GroupedBarChartDemo',
      'RiskMatrixDemo',
    ]
    for (const name of chartDemos) {
      const block =
        new RegExp(`function ${name}\\(\\)[\\s\\S]*?\\n\\}`).exec(
          demosSource,
        )?.[0] ?? ''
      expect(block, `${name} should render ChartFigure`).toContain(
        '<ChartFigure',
      )
      expect(block, `${name} should set a figure number`).toMatch(
        /fig="Fig\. \d{2}"/,
      )
      expect(block, `${name} should set a caption`).toContain('caption=')
      expect(block, `${name} should set a source`).toContain('source=')
      expect(block, `${name} should set a data table`).toContain('table=')
    }
  })

  it('keeps chart and overlay docs claims aligned with the implementation', () => {
    const pagesSource = read('apps/docs/src/pages.tsx')
    expect(pagesSource).not.toContain('10 by 10')
    expect(pagesSource).toMatch(/WaffleLattice[\s\S]*?1000 cells/)
    expect(pagesSource).toContain('backdrop dismissal')
    expect(pagesSource).toContain('response-scale legend')
  })

  it('docs app renders a semantic props summary table for every page', () => {
    const app = read('apps/docs/src/App.tsx')
    expect(app).toContain('page.props.map')
    expect(app).toContain('<table')
    expect(app).toContain('<caption>')
    expect(app).toContain('scope="col"')
  })

  it('docs package declares name, scripts, and dependencies', () => {
    const pkg = JSON.parse(read('apps/docs/package.json')) as {
      name?: string
      private?: boolean
      type?: string
      scripts?: Record<string, string>
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }

    expect(pkg.name).toBe('folio-ui-prj-docs')
    expect(pkg.private).toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.scripts?.dev).toBe('vite')
    expect(pkg.scripts?.build).toContain('tsc --noEmit')
    expect(pkg.scripts?.build).toContain('vite build')
    expect(pkg.scripts?.preview).toBe('vite preview')
    expect(pkg.dependencies?.['@goodmeow-prj/folio-ui-prj']).toBe(
      read('VERSION').trim(),
    )
    expect(pkg.dependencies?.react).toBe('^18.3.1')
    expect(pkg.dependencies?.['react-dom']).toBe('^18.3.1')
    for (const devDependency of [
      '@types/react',
      '@types/react-dom',
      '@vitejs/plugin-react',
      'typescript',
      'vite',
    ]) {
      expect(pkg.devDependencies, `missing devDependency: ${devDependency}`).toHaveProperty(
        devDependency,
      )
    }
  })

  it('docs version badge reads root VERSION through a Vite define', () => {
    const viteConfig = read('apps/docs/vite.config.ts')
    const envDeclaration = read('apps/docs/src/vite-env.d.ts')
    const demosSource = read('apps/docs/src/demos.tsx')

    expect(viteConfig).toContain('VERSION')
    expect(viteConfig).toContain('__FOLIO_VERSION__')
    expect(envDeclaration).toContain('__FOLIO_VERSION__')
    expect(demosSource).toContain('__FOLIO_VERSION__')
    expect(demosSource).not.toMatch(/\bv\d+\.\d+\.\d+\b/)
  })

  it('docs main page spans the full spread grid width', () => {
    const app = read('apps/docs/src/App.tsx')
    const css = read('apps/docs/src/docs.css')

    expect(app).toMatch(/<Page\s+side="left"\s+className="folio-docs-page"/)
    expect(css).toMatch(
      /\.folio-docs-main\s+\.folio-docs-page\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/,
    )
    expect(css).toMatch(
      /\.folio-docs-main\s+\.folio-docs-page\s*\{[^}]*padding:\s*0/,
    )
  })

  it('root package defines docs build and dev scripts', () => {
    const rootPkg = JSON.parse(read('package.json')) as {
      scripts?: Record<string, string>
    }
    expect(rootPkg.scripts?.['docs:build']).toBe(
      'npm run build && npm run build -w folio-ui-prj-docs',
    )
    expect(rootPkg.scripts?.['docs:dev']).toBe(
      'npm run build && npm run dev -w folio-ui-prj-docs',
    )
  })

  it('docs source does not import antd, Ant Design, or HeroUI', () => {
    const files = sourceFiles(resolve(docsRoot, 'src'))
    expect(files.length).toBeGreaterThan(0)

    const forbiddenImport =
      /(?:\bfrom\s+|\bimport\s*\(?\s*|\brequire\s*\(\s*|\bimport\s+)['"](?:antd|@antd|@heroui|@ant-design)(?:\/[^'"]*)?['"]/
    for (const file of files) {
      expect(readFileSync(file, 'utf-8'), file).not.toMatch(forbiddenImport)
    }

    const pkg = JSON.parse(read('apps/docs/package.json')) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    for (const section of [pkg.dependencies, pkg.devDependencies]) {
      for (const dependency of Object.keys(section ?? {})) {
        expect(dependency).not.toMatch(/^(?:antd|@antd|@heroui|@ant-design)/)
      }
    }
  })
})
