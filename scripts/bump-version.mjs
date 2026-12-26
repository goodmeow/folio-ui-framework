#!/usr/bin/env node
// Bump the synchronized version across VERSION, workspace package manifests,
// and package-lock workspace entries. Usage: npm run version:bump -- 0.2.0
// Add the matching CHANGELOG.md section yourself; `npm run version:check`
// verifies the result.

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const next = process.argv[2]
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

if (!next || !SEMVER.test(next)) {
  console.error('usage: npm run version:bump -- <semver> (e.g. 0.2.0 or 1.0.0-rc.1)')
  process.exit(2)
}

const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const writeJson = (path, value) => {
  writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`)
}

for (const path of [
  'package.json',
  'packages/ui/package.json',
  'apps/docs/package.json',
]) {
  const pkg = readJson(path)
  pkg.version = next
  if (path === 'apps/docs/package.json') {
    pkg.dependencies = { ...pkg.dependencies, '@goodmeow-prj/folio-ui-prj': next }
  }
  writeJson(path, pkg)
}

const lock = readJson('package-lock.json')
if (!lock.packages) lock.packages = {}
if (!lock.packages['']) lock.packages[''] = {}
lock.packages[''].version = next
if (lock.packages['packages/ui']) {
  lock.packages['packages/ui'].version = next
}
if (lock.packages['apps/docs']) {
  lock.packages['apps/docs'].version = next
  if (lock.packages['apps/docs'].dependencies?.['@goodmeow-prj/folio-ui-prj']) {
    lock.packages['apps/docs'].dependencies['@goodmeow-prj/folio-ui-prj'] = next
  }
}
writeJson('package-lock.json', lock)

writeFileSync(resolve(root, 'VERSION'), `${next}\n`)
console.log(`Bumped versions to ${next}. Add a "## [${next}]" entry to CHANGELOG.md, then run npm run version:check.`)
