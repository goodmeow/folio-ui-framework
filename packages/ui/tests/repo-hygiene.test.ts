import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(process.cwd(), '../..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

describe('repository hygiene and versioning', () => {
  it('keeps VERSION, manifests, lockfile, and changelog in sync', () => {
    const version = read('VERSION').trim()
    expect(version).toMatch(/^\d+\.\d+\.\d+/)
    expect(JSON.parse(read('package.json')).version).toBe(version)
    expect(JSON.parse(read('packages/ui/package.json')).version).toBe(version)
    expect(JSON.parse(read('apps/docs/package.json')).version).toBe(version)
    expect(
      JSON.parse(read('apps/docs/package.json')).dependencies?.[
        '@goodmeow-prj/folio-ui-prj'
      ],
    ).toBe(version)
    const lock = JSON.parse(read('package-lock.json'))
    expect(lock.packages[''].version).toBe(version)
    expect(lock.packages['packages/ui'].version).toBe(version)
    expect(lock.packages['apps/docs'].version).toBe(version)
    expect(
      lock.packages['apps/docs'].dependencies?.['@goodmeow-prj/folio-ui-prj'],
    ).toBe(version)
    expect(read('CHANGELOG.md')).toContain(`## [${version}]`)
  })

  it('keeps root and package README public export lists in sync', () => {
    const exportCatalog = (readme: string) =>
      /- \*\*Theme & utilities:\*\*([\s\S]*?)(?:\n\n|$)/.exec(readme)?.[1]
        ?.replace(/\s+/g, ' ')
        .trim() ?? ''
    const rootCatalog = exportCatalog(read('README.md'))
    expect(rootCatalog).toBe(exportCatalog(read('packages/ui/README.md')))
    expect(rootCatalog).toContain('FOLIO_THEME_IDS')
    expect(rootCatalog).toContain('ThemeContext')
  })

  it('declares the GPL-3.0-only project license consistently', () => {
    expect(JSON.parse(read('package.json')).license).toBe('GPL-3.0-only')
    expect(JSON.parse(read('packages/ui/package.json')).license).toBe('GPL-3.0-only')
    expect(JSON.parse(read('apps/docs/package.json')).license).toBe('GPL-3.0-only')
    const license = read('LICENSE')
    expect(license).toContain('GNU GENERAL PUBLIC LICENSE')
    expect(license).toContain('Version 3, 29 June 2007')
  })

  it('ignores build output, dependencies, env files, and local scratch', () => {
    const ignore = read('.gitignore')
    for (const pattern of ['node_modules/', 'dist/', 'coverage/', '.opencode/', 'opencode.jsonc', '.superpowers/', 'docs/superpowers/', '.env', '*.log', '*.tgz']) {
      expect(ignore).toContain(pattern)
    }
  })

  it('ships repo guidance and hygiene scripts', () => {
    const agents = read('AGENTS.md')
    expect(agents).toContain('npm run verify:build')
    expect(agents).toContain('npm run sanitize')
    expect(agents).toContain('npm run version:check')
    expect(read('scripts/sanitize.mjs')).toContain('sanitize check')
    expect(read('scripts/check-version.mjs')).toContain('version check')
    expect(read('scripts/bump-version.mjs')).toContain('Bumped versions')
    expect(read('package.json')).toContain('"sanitize"')
    expect(read('package.json')).toContain('"version:check"')
  })

  it('documents contributor setup, Node version, and CI checks', () => {
    const contributing = read('CONTRIBUTING.md')
    expect(contributing).toContain('npm ci')
    expect(contributing).toContain('npm run verify:build')
    expect(contributing).toContain('GPL-3.0-only')
    expect(read('.nvmrc').trim()).toMatch(/^\d+/)
    expect(JSON.parse(read('package.json')).engines.node).toBe('>=20.19.0')
    const ci = read('.github/workflows/ci.yml')
    for (const command of ['npm ci', 'npm test', 'npm run typecheck', 'npm run build', 'npm run verify:build', 'npm run docs:build', 'npm run sanitize', 'npm run version:check']) {
      expect(ci).toContain(command)
    }
    expect(read('.github/pull_request_template.md')).toContain('npm run sanitize')
  })
})
