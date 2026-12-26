#!/usr/bin/env node
// Verify that VERSION, workspace package manifests, package-lock entries, and
// CHANGELOG stay on the same semantic version. Run with `npm run version:check`.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const errors = []
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

const version = readFileSync(resolve(root, 'VERSION'), 'utf8').trim()
if (!SEMVER.test(version)) errors.push(`VERSION is not semver: ${version}`)

const docsPackage = readJson('apps/docs/package.json')
const manifests = {
  'package.json': readJson('package.json').version,
  'packages/ui/package.json': readJson('packages/ui/package.json').version,
  'apps/docs/package.json': docsPackage.version,
}

const lock = readJson('package-lock.json')
manifests['package-lock.json packages[""]'] = lock.packages?.['']?.version
manifests['package-lock.json packages["packages/ui"]'] = lock.packages?.['packages/ui']?.version
manifests['package-lock.json packages["apps/docs"]'] = lock.packages?.['apps/docs']?.version

for (const [label, value] of Object.entries(manifests)) {
  if (value !== version) errors.push(`${label} version ${value ?? '<missing>'} != VERSION ${version}`)
}

const docsDependency = docsPackage.dependencies?.['@goodmeow-prj/folio-ui-prj']
if (docsDependency !== version) {
  errors.push(
    `apps/docs/package.json dependency @goodmeow-prj/folio-ui-prj ${docsDependency ?? '<missing>'} != VERSION ${version}`,
  )
}
const lockDocsDependency = lock.packages?.['apps/docs']?.dependencies?.['@goodmeow-prj/folio-ui-prj']
if (lockDocsDependency !== version) {
  errors.push(
    `package-lock.json packages["apps/docs"] dependency @goodmeow-prj/folio-ui-prj ${lockDocsDependency ?? '<missing>'} != VERSION ${version}`,
  )
}

const changelog = readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8')
if (!new RegExp(`^## \\[${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`, 'm').test(changelog)) {
  errors.push(`CHANGELOG.md has no "## [${version}]" section`)
}

if (errors.length > 0) {
  console.error('version check failed:')
  for (const error of errors) console.error(`  ${error}`)
  process.exit(1)
}

console.log(`version check OK (${version})`)
