import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokensCss = readFileSync(
  resolve(process.cwd(), 'src/styles/tokens.css'),
  'utf-8',
)

describe('tokens.css theme crossfade', () => {
  it('transitions theme colors on .theme-fading and descendants for 400ms', () => {
    const rule = tokensCss.match(
      /:root\.theme-fading\s*,\s*:root\.theme-fading \*\s*,\s*:root\.theme-fading \*::before\s*,\s*:root\.theme-fading \*::after\s*\{([^}]*)\}/,
    )
    expect(rule).not.toBeNull()
    const block = rule?.[1] ?? ''
    expect(block).toContain('400ms')
    expect(block).toContain('var(--ease-std)')
    for (const property of [
      'background-color',
      'border-color',
      'color',
      'fill',
      'stroke',
    ]) {
      expect(block).toContain(property)
    }
  })

  it('crossfades root view-transition snapshots for 400ms', () => {
    const rule = tokensCss.match(
      /::view-transition-old\(root\)\s*,\s*::view-transition-new\(root\)\s*\{([^}]*)\}/,
    )
    expect(rule).not.toBeNull()
    const block = rule?.[1] ?? ''
    expect(block).toMatch(/animation-duration:\s*400ms/)
    expect(block).toContain('var(--ease-std)')
  })

  it('clamps theme transition and view-transition durations under reduced motion', () => {
    const media = tokensCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(media).not.toBeNull()
    const block = media?.[1] ?? ''
    expect(block).toContain(':root.theme-fading')
    expect(block).toContain('::view-transition-old(root)')
    expect(block).toContain('::view-transition-new(root)')
    expect(block).toMatch(/transition-duration:\s*120ms\s*!important/)
    expect(block).toMatch(/animation-duration:\s*120ms\s*!important/)
  })
})
