import { readFileSync } from 'node:fs'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import * as folio from '../src/index'

function runtimeExportsFromSource(source: string): string[] {
  const names = new Set<string>()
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

function fromTestDir(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

const sourcePath = fromTestDir('../src/index.ts')

describe('public exports', () => {
  it('exports exactly the runtime exports declared in src/index.ts', () => {
    const declared = runtimeExportsFromSource(readFileSync(sourcePath, 'utf-8'))
    expect(declared.length).toBeGreaterThan(35)
    expect(declared).toContain('Page')
    expect(declared).toContain('DARK_FOLIO_THEME')
    expect(declared).toContain('useModalDialog')
    expect(declared).toContain('downloadCsv')
    expect(Object.keys(folio).sort()).toEqual(declared)
  })

  it('exports seven themes', () => {
    expect(folio.FOLIO_THEMES).toHaveLength(7)
  })
})
