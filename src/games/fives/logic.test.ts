import { describe, expect, it } from 'vitest'
import { ANSWERS, dailyAnswers, fivesOutcome, hardModeViolation, isValidWord, scoreGuess } from './logic'

describe('scoreGuess', () => {
  it('marks exact, present and absent letters', () => {
    expect(scoreGuess('crane', 'cater')).toEqual(['correct', 'present', 'present', 'absent', 'present'])
  })
  it('handles duplicate letters in the guess', () => {
    // answer has one L; first L is misplaced, second L is absent
    expect(scoreGuess('llama', 'hello')).toEqual(['present', 'present', 'absent', 'absent', 'absent'])
    // exact match takes priority over an earlier present
    expect(scoreGuess('sassy', 'brass')).toEqual(['present', 'present', 'absent', 'correct', 'absent'])
  })
  it('handles duplicate letters in the answer', () => {
    expect(scoreGuess('eerie', 'there')).toEqual(['present', 'absent', 'present', 'absent', 'correct'])
  })
  it('all correct', () => {
    expect(scoreGuess('apple', 'apple').every((m) => m === 'correct')).toBe(true)
  })
})

describe('word lists', () => {
  it('validates real words and rejects junk', () => {
    expect(isValidWord('crane')).toBe(true)
    expect(isValidWord('zzzzz')).toBe(false)
    expect(isValidWord('xylyl')).toBe(true)
  })
  it('every answer is a valid guess and five letters', () => {
    for (const w of ANSWERS) {
      expect(w).toMatch(/^[a-z]{5}$/)
      expect(isValidWord(w)).toBe(true)
    }
  })
})

describe('daily answers', () => {
  it('are deterministic and unique within a day', () => {
    const a = dailyAnswers('2027-03-01', 16)
    expect(a).toEqual(dailyAnswers('2027-03-01', 16))
    expect(new Set(a).size).toBe(16)
  })
  it('board 1 is shared across board counts', () => {
    expect(dailyAnswers('2027-01-05', 1)[0]).toBe(dailyAnswers('2027-01-05', 8)[0])
  })
  it('board 1 does not repeat for a full rotation', () => {
    const seen = new Set<string>()
    for (let d = 0; d < 1000; d++) {
      const key = new Date(Date.UTC(2026, 11, 15 + d)).toISOString().slice(0, 10)
      const w = dailyAnswers(key, 1)[0]
      expect(seen.has(w)).toBe(false)
      seen.add(w)
    }
  })
})

describe('hard mode', () => {
  it('requires greens in place and yellows included', () => {
    const hist = [{ guess: 'crane', marks: scoreGuess('crane', 'cater') }]
    expect(hardModeViolation('cloud', hist)).toMatch(/contain/)
    expect(hardModeViolation('tacos', hist)).toMatch(/Letter 1/)
    expect(hardModeViolation('carte', hist)).toBeNull()
  })
})

describe('par outcome', () => {
  it('uses guesses when everything is solved', () => {
    expect(fivesOutcome({ boards: 4, solvedAt: [3, 5, 6, 7], guessesUsed: 7, maxGuesses: 9, par: 8, unsolvedPenalty: 2 })).toEqual({ strokes: 7, parDiff: -1, solved: 4 })
  })
  it('penalises unsolved boards', () => {
    expect(fivesOutcome({ boards: 4, solvedAt: [3, null, 6, null], guessesUsed: 9, maxGuesses: 9, par: 8, unsolvedPenalty: 2 })).toEqual({ strokes: 13, parDiff: 5, solved: 2 })
  })
})
