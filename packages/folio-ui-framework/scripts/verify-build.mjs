import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const distDir = resolve(rootDir, 'dist')
const errors = []

function collectTargets(value) {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectTargets)
  }
  return []
}

for (const file of [
  'index.js',
  'index.d.ts',
  'styles.css',
  'tokens.css',
  'base.css',
]) {
  if (!existsSync(resolve(distDir, file))) {
    errors.push(`missing dist/${file}`)
  }
}

const pkg = JSON.parse(
  readFileSync(resolve(rootDir, 'package.json'), 'utf-8'),
)
const exportsMap = pkg.exports ?? {}

for (const key of ['.', './styles.css', './tokens.css', './base.css']) {
  if (!(key in exportsMap)) {
    errors.push(`missing exports key: ${key}`)
  }
}

for (const [key, value] of Object.entries(exportsMap)) {
  for (const target of collectTargets(value)) {
    if (!existsSync(resolve(rootDir, target))) {
      errors.push(`missing export target for ${key}: ${target}`)
    }
  }
}

const stylesPath = resolve(distDir, 'styles.css')
if (existsSync(stylesPath)) {
  const styles = readFileSync(stylesPath, 'utf-8')
  for (const needle of [
    ':root[data-theme="night-edition"]',
    '.folio-btn',
    '.folio-data-table',
    '.folio-rot-bars',
    '.folio-band',
  ]) {
    if (!styles.includes(needle)) {
      errors.push(`styles.css missing: ${needle}`)
    }
  }
  if (/^\s*body\s*\{/m.test(styles)) {
    errors.push('styles.css must not include the global body rule')
  }
}

const basePath = resolve(distDir, 'base.css')
if (existsSync(basePath)) {
  const base = readFileSync(basePath, 'utf-8')
  if (!/^\s*body\s*\{/m.test(base)) {
    errors.push('base.css missing: body {')
  }
  for (const needle of [':focus-visible', 'prefers-reduced-motion']) {
    if (!base.includes(needle)) {
      errors.push(`base.css missing: ${needle}`)
    }
  }
}

const expectedExports = [
  'FOLIO_THEMES',
  'applyTheme',
  'ThemeProvider',
  'useTheme',
  'Spread',
  'Button',
  'Segmented',
  'TextInput',
  'Badge',
  'Tooltip',
  'Dialog',
  'Drawer',
  'ThemePanel',
  'MastheadBand',
  'KpiStrip',
  'GridOverlay',
  'DataTable',
  'DataIndexTable',
  'toCsv',
  'ChartFigure',
  'UnitMatrix',
  'StackedBarChart',
  'DumbbellChart',
  'RotatedBarsStage',
  'Heatmap',
  'WaffleLattice',
  'LikertBars',
  'ScrollLineChart',
  'ScrollyStackedColumns',
  'ScatterPlot',
  'useEditorialShortcuts',
  'announce',
  'useReveal',
  'useCountUp',
  'useScrollProgress',
]

if (existsSync(resolve(distDir, 'index.js'))) {
  try {
    const mod = await import('../dist/index.js')
    for (const name of expectedExports) {
      if (!(name in mod) || mod[name] === undefined) {
        errors.push(`missing runtime export: ${name}`)
      }
    }
  } catch (error) {
    errors.push(
      `failed to import dist/index.js: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error)
  }
  process.exit(1)
}

console.log('verify-build OK')
