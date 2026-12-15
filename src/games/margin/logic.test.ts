import { describe, expect, it } from 'vitest'
import { efficiency, makeMarket, optimalPrice, sales } from './logic'
import { bustChance, makeDeck, parStrategyScore, replay, roundScore } from '../bust/logic'
import { makeQuestions, oddsScore } from '../odds/logic'

describe('margin', () => {
  it('optimal price beats nearby prices', () => {
    for (let i = 0; i < 50; i++) {
      const m = makeMarket(`s${i}`)
      const p = optimalPrice(m, 0)
      const best = sales(m, 0, p).profit
      expect(best).toBeGreaterThanOrEqual(sales(m, 0, p * 0.9).profit - 1)
      expect(best).toBeGreaterThanOrEqual(sales(m, 0, p * 1.1).profit - 1)
      expect(p).toBeGreaterThan(m.cost)
    }
  })
  it('efficiency is ~100% at the optimum and lower otherwise', () => {
    const m = makeMarket('x')
    const opt = Array.from({ length: 6 }, (_, w) => Math.round(optimalPrice(m, w) * 100) / 100)
    expect(efficiency(m, opt)).toBeGreaterThan(99.5)
    expect(efficiency(m, opt.map((p) => p * 1.3))).toBeLessThan(97)
  })
})

describe('bust', () => {
  it('deck has 40 cards and replay busts on duplicate values', () => {
    const deck = makeDeck('d')
    expect(deck).toHaveLength(40)
    const { rounds } = replay(deck, 'dddddddddddd')
    const first = rounds[0]
    const vals = first.cards.map((c) => c.v)
    expect(first.busted).toBe(new Set(vals).size < vals.length)
    expect(roundScore(first)).toBe(0)
  })
  it('bust chance counts remaining matching cards', () => {
    const deck = makeDeck('e')
    const c = bustChance(deck, 1, [deck[0]])
    expect(c).toBeCloseTo(3 / 39, 5)
  })
  it('par strategy is deterministic and positive', () => {
    expect(parStrategyScore(makeDeck('p'))).toBe(parStrategyScore(makeDeck('p')))
    expect(parStrategyScore(makeDeck('p'))).toBeGreaterThan(0)
  })
})

describe('odds', () => {
  it('makes five distinct valid questions', () => {
    for (let i = 0; i < 100; i++) {
      const qs = makeQuestions(`q${i}`)
      expect(qs).toHaveLength(5)
      for (const q of qs) {
        expect(q.p).toBeGreaterThan(0)
        expect(q.p).toBeLessThanOrEqual(1)
      }
      expect(new Set(qs.map((q) => q.text)).size).toBe(5)
    }
  })
  it('scores', () => {
    expect(oddsScore(50, 0.5)).toBe(100)
    expect(oddsScore(60, 0.5)).toBe(61)
  })
})
