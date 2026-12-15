import { describe, expect, it } from 'vitest'
import { acceptable, makeChain } from './logic'
import { isPair, PAIRS } from './data'

describe('chain', () => {
  it('has a large compound bank', () => {
    expect(PAIRS.length).toBeGreaterThan(400)
  })
  it('builds valid chains for a year of days', () => {
    for (let d = 0; d < 365; d++) {
      const c = makeChain(`day${d}`)
      expect(c).toHaveLength(6)
      expect(new Set(c).size).toBe(6)
      for (let i = 0; i < c.length - 1; i++) expect(isPair(c[i], c[i + 1])).toBe(true)
    }
  })
  it('accepts alternative links', () => {
    const c = ['sun', 'flower', 'pot', 'luck']
    expect(acceptable(c, 1, 'flower')).toBe(true)
    expect(acceptable(c, 1, 'FLOWER ')).toBe(true)
    expect(acceptable(c, 2, 'bed')).toBe(false)
  })
})
