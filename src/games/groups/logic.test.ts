import { describe, expect, it } from 'vitest'
import { checkGuess, groupsParDiff, makePuzzle } from './logic'
import { GROUPS } from './data'

describe('groups', () => {
  it('has a healthy bank at each level', () => {
    for (const l of [1, 2, 3, 4]) expect(GROUPS.filter((g) => g.level === l).length).toBeGreaterThanOrEqual(15)
  })
  it('builds valid, deterministic, unambiguous puzzles for a year of days', () => {
    for (let d = 0; d < 365; d++) {
      const seed = `2027-day-${d}`
      const p = makePuzzle(seed)
      expect(p).toEqual(makePuzzle(seed))
      const words = p.flatMap((g) => g.words)
      expect(new Set(words).size).toBe(16)
      // no word is a candidate of another chosen group
      for (const g of p) {
        const def = GROUPS.find((x) => x.name === g.name)!
        for (const other of p) if (other !== g) for (const w of other.words) expect(def.words).not.toContain(w)
      }
    }
  })
  it('checks guesses', () => {
    const p = makePuzzle('x')
    expect(checkGuess(p, p[0].words).group?.name).toBe(p[0].name)
    expect(checkGuess(p, [...p[0].words.slice(0, 3), p[1].words[0]]).oneAway).toBe(true)
  })
  it('par', () => {
    expect(groupsParDiff(1, [1, 2, 3, 4], true)).toBe(0)
    expect(groupsParDiff(0, [1, 2, 3, 4], true)).toBe(-1)
    expect(groupsParDiff(0, [4, 1, 2, 3], true)).toBe(-2)
    expect(groupsParDiff(4, [1], false)).toBe(4)
  })
})
