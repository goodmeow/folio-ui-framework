import { describe, expect, it } from 'vitest'
import { cx } from './cx'

describe('cx', () => {
  it('joins truthy strings with single spaces', () => {
    expect(cx('folio-rule', 'folio-rule--strong')).toBe('folio-rule folio-rule--strong')
  })

  it('filters false, null, undefined, and empty strings', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b')
  })

  it('returns an empty string when no truthy values are given', () => {
    expect(cx(false, null, undefined, '')).toBe('')
  })
})
