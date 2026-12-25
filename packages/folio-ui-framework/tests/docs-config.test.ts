import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(process.cwd(), '../..')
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
  it('index.html sets theme-color, Geist fonts, and a zero-FOUC inline theme script', () => {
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

    expect(html.indexOf('localStorage')).toBeLessThan(html.indexOf('<div id="root"'))
    expect(html).toContain('<script type="module" src="/src/main.tsx">')
  })

  it('page registry contains every page id', () => {
    const source = read('apps/docs/src/pages.tsx')

    for (const pageId of PAGE_IDS) {
      expect(source, `missing page id: ${pageId}`).toMatch(
        new RegExp(`['"]${pageId}['"]`),
      )
    }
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

    expect(pkg.name).toBe('folio-ui-framework-docs')
    expect(pkg.private).toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.scripts?.dev).toBe('vite')
    expect(pkg.scripts?.build).toContain('tsc --noEmit')
    expect(pkg.scripts?.build).toContain('vite build')
    expect(pkg.scripts?.preview).toBe('vite preview')
    expect(pkg.dependencies?.['folio-ui-framework']).toBe('0.1.0')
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

  it('root package defines docs build and dev scripts', () => {
    const rootPkg = JSON.parse(read('package.json')) as {
      scripts?: Record<string, string>
    }
    expect(rootPkg.scripts?.['docs:build']).toBe(
      'npm run build && npm run build -w folio-ui-framework-docs',
    )
    expect(rootPkg.scripts?.['docs:dev']).toBe(
      'npm run build && npm run dev -w folio-ui-framework-docs',
    )
  })

  it('docs source does not import antd or HeroUI', () => {
    const files = sourceFiles(resolve(docsRoot, 'src'))
    expect(files.length).toBeGreaterThan(0)

    const forbiddenImport = /(?:from\s+|import\s*\(?\s*|require\s*\(\s*)['"](?:antd|@antd|@heroui)/
    for (const file of files) {
      expect(readFileSync(file, 'utf-8'), file).not.toMatch(forbiddenImport)
    }

    const pkg = JSON.parse(read('apps/docs/package.json')) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    for (const section of [pkg.dependencies, pkg.devDependencies]) {
      for (const dependency of Object.keys(section ?? {})) {
        expect(dependency).not.toMatch(/^(?:antd|@antd|@heroui)/)
      }
    }
  })
})
