import { describe, expect, it } from 'vitest'
import { contrastRatio, hexToRgb, relativeLuminance } from './contrast'

describe('contrast math', () => {
  it('converts 6-digit hex to RGB', () => {
    expect(hexToRgb('#6C50F6')).toEqual([108, 80, 246])
  })
  it('computes black/white contrast as 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    expect(relativeLuminance('#FFFFFF')).toBe(1)
  })
  it('computes identical colours as 1', () => {
    expect(contrastRatio('#E8E6EF', '#E8E6EF')).toBe(1)
  })
  it('throws on invalid hex', () => {
    expect(() => hexToRgb('#GGG')).toThrow()
  })
})
