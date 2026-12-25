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

function runtimeExportsFromSource(source) {
  const names = new Set()
  const cleaned = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
  for (const match of cleaned.matchAll(/(?:^|\n)\s*export\s*\{([\s\S]*?)\}/g)) {
    for (const raw of match[1].split(',')) {
      const specifier = raw.trim()
      if (!specifier || specifier.startsWith('type ')) continue
      const parts = specifier.split(/\s+as\s+/)
      names.add((parts[1] ?? parts[0]).trim())
    }
  }
  for (const match of cleaned.matchAll(
    /(?:^|\n)\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    names.add(match[1])
  }
  return [...names].sort()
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

for (const file of ['dist', 'README.md', 'THIRD_PARTY_NOTICES.md']) {
  if (!Array.isArray(pkg.files) || !pkg.files.includes(file)) {
    errors.push(`package.json files missing: ${file}`)
  }
}

for (const file of ['README.md', 'THIRD_PARTY_NOTICES.md']) {
  if (!existsSync(resolve(rootDir, file))) {
    errors.push(`missing package file: ${file}`)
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

const sourcePath = resolve(rootDir, 'src/index.ts')
const runtimeExports = existsSync(sourcePath)
  ? runtimeExportsFromSource(readFileSync(sourcePath, 'utf-8'))
  : []

if (runtimeExports.length === 0) {
  errors.push('could not determine runtime exports from src/index.ts')
}

if (existsSync(resolve(distDir, 'index.js'))) {
  try {
    const mod = await import('../dist/index.js')
    const expected = new Set(runtimeExports)
    for (const name of runtimeExports) {
      if (!(name in mod) || mod[name] === undefined) {
        errors.push(`missing runtime export: ${name}`)
      }
    }
    for (const name of Object.keys(mod)) {
      if (!expected.has(name)) {
        errors.push(`unparsed runtime export in src/index.ts: ${name}`)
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
