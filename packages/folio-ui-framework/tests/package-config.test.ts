import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

interface PackageJson {
  files?: string[]
  scripts?: Record<string, string>
  exports?: Record<string, unknown>
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

function fromTestDir(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

const packageRoot = fromTestDir('..')
const repoRoot = fromTestDir('../../..')

const packageJson = JSON.parse(
  readFileSync(resolve(packageRoot, 'package.json'), 'utf-8'),
) as PackageJson

const rootPackageJson = JSON.parse(
  readFileSync(resolve(repoRoot, 'package.json'), 'utf-8'),
) as PackageJson

function stringTargets(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(stringTargets)
  }
  return []
}

describe('package configuration', () => {
  it('defines build, verify:build, and prepack scripts', () => {
    const scripts = packageJson.scripts ?? {}
    expect(scripts.build).toContain('vite build')
    expect(scripts.build).toContain('scripts/build-css.mjs')
    expect(scripts.build).toContain('tsc -p tsconfig.build.json')
    expect(scripts['verify:build']).toBe('node scripts/verify-build.mjs')
    expect(scripts.prepack).toBe('npm run build')
  })

  it('defines root build and verify:build scripts', () => {
    const scripts = rootPackageJson.scripts ?? {}
    expect(scripts.build).toBe('npm run build -w folio-ui-framework')
    expect(scripts['verify:build']).toBe(
      'npm run verify:build -w folio-ui-framework',
    )
  })

  it('maps public exports under dist', () => {
    const exportsMap = packageJson.exports ?? {}
    for (const key of ['.', './styles.css', './tokens.css', './base.css']) {
      expect(exportsMap, `missing export key: ${key}`).toHaveProperty(key)
      const targets = stringTargets(exportsMap[key])
      expect(targets.length, `no target for export: ${key}`).toBeGreaterThan(0)
      for (const target of targets) {
        expect(target, `export ${key} target`).toMatch(/^\.\/dist\//)
      }
    }
  })

  it('ships dist, README, and third-party notices in the package', () => {
    expect(packageJson.files).toEqual(
      expect.arrayContaining(['dist', 'README.md', 'THIRD_PARTY_NOTICES.md']),
    )
    for (const file of ['README.md', 'THIRD_PARTY_NOTICES.md']) {
      expect(existsSync(resolve(packageRoot, file)), file).toBe(true)
    }

    const readme = readFileSync(resolve(packageRoot, 'README.md'), 'utf-8')
    expect(readme).toContain('npm install folio-ui-framework')
    expect(readme).toContain('getThemeInitScript')
    expect(readme).toContain('THIRD_PARTY_NOTICES.md')

    const notices = readFileSync(
      resolve(packageRoot, 'THIRD_PARTY_NOTICES.md'),
      'utf-8',
    )
    expect(notices).toContain('Google AI Studio')
    expect(notices).toContain('Brunno Orpinelli')
    expect(notices).toContain('MIT License')
    expect(notices).toContain('Copyright (c) 2026 Brunno Orpinelli')
  })

  it('has no runtime dependencies and declares React peers', () => {
    expect(packageJson.dependencies ?? {}).toEqual({})
    expect(packageJson.peerDependencies?.react).toBe('>=18.3.0 <20')
    expect(packageJson.peerDependencies?.['react-dom']).toBe('>=18.3.0 <20')
  })
})
