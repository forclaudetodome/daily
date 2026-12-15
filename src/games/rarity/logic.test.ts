import { describe, expect, it } from 'vitest'
import { builtInRounds, dailyRound, estimateShares, matchAnswer, parseRoundJson, rarityFromShare, rarityParDiff, searchBank, shareFromRarity, typicalRarity } from './logic'

describe('rarity maths', () => {
  it('maps share to a capped log scale', () => {
    expect(rarityFromShare(100)).toBe(0)
    expect(rarityFromShare(10)).toBe(40)
    expect(rarityFromShare(1)).toBe(80)
    expect(rarityFromShare(0.01)).toBe(100)
    expect(rarityFromShare(0)).toBe(100)
  })
  it('round-trips rarity and share approximately', () => {
    expect(rarityFromShare(shareFromRarity(60))).toBe(60)
  })
  it('estimator normalises and orders by familiarity', () => {
    const s = estimateShares([5, 3, 1, 1])
    expect(s[0]).toBeGreaterThan(s[1])
    expect(s[1]).toBeGreaterThan(s[2])
    expect(s.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 0)
    // Bigger pool → each answer rarer
    expect(estimateShares([5, 5, 5, 5, 5, 5])[0]).toBeLessThan(estimateShares([5, 5])[0])
  })
})

describe('built-in rounds', () => {
  const rounds = builtInRounds()
  it('loads at least 20 valid rounds', () => {
    expect(rounds.length).toBeGreaterThanOrEqual(20)
    for (const r of rounds) {
      expect(r.answers.length).toBeGreaterThanOrEqual(30)
      expect(r.source).toBe('ai-estimated')
      for (const a of r.answers) expect(a.share).toBeGreaterThan(0)
    }
  })
  it('daily round is deterministic', () => {
    expect(dailyRound('2027-02-02').id).toBe(dailyRound('2027-02-02').id)
  })
  it('typical rarity is low and par diff behaves', () => {
    const r = rounds.find((x) => x.id === 'africa')!
    const t = typicalRarity(r)
    expect(t).toBeGreaterThan(15)
    expect(t).toBeLessThan(65)
    expect(rarityParDiff(300, r, 'classic')).toBe(-2)
    expect(rarityParDiff(0, r, 'classic')).toBe(3)
  })
})

describe('matching', () => {
  const r = builtInRounds().find((x) => x.id === 'africa')!
  it('matches names, aliases, accents and typos', () => {
    expect(matchAnswer(r, 'nigeria')?.name).toBe('Nigeria')
    expect(matchAnswer(r, 'cote divoire')?.name).toBe('Ivory Coast')
    expect(matchAnswer(r, 'The Gambia')?.name).toBe('Gambia')
    expect(matchAnswer(r, 'Madagascr')?.name).toBe('Madagascar')
    expect(matchAnswer(r, 'France')).toBeNull()
    expect(matchAnswer(r, '')).toBeNull()
  })
  it('does not confuse Niger and Nigeria', () => {
    expect(matchAnswer(r, 'niger')?.name).toBe('Niger')
  })
})

describe('generation', () => {
  it('finds rounds for questions and study topics', () => {
    expect(searchBank('A-level Edexcel Economics, market failure')[0].round.id).toBe('marketfailure')
    expect(searchBank('Name a country in Africa')[0].round.id).toBe('africa')
    expect(searchBank('The Cold War')[0].round.id).toBe('coldwar')
    expect(searchBank('Identify a UK prime minister')[0].round.id).toBe('ukpm')
    expect(searchBank('zzqx')).toEqual([])
  })
  it('parses assistant JSON and rejects junk', () => {
    const ok = parseRoundJson('Here you go: {"prompt":"Name a dog breed","answers":[{"name":"Labrador","share":20},{"name":"Poodle","share":10},{"name":"Basenji","share":0.2,"aliases":["Congo dog"]}]} thanks')
    expect(ok.ok).toBe(true)
    if (ok.ok) {
      expect(ok.round.answers).toHaveLength(3)
      expect(ok.round.method).toMatch(/AI-estimated/)
    }
    expect(parseRoundJson('nope').ok).toBe(false)
    expect(parseRoundJson('{"prompt":"x","answers":[]}').ok).toBe(false)
  })
})
