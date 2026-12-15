import { dayNumber } from '../../lib/date'
import { rngFor, shuffle } from '../../lib/rng'
import { ANSWERS_RAW, VALID_RAW } from './words'

export type Mark = 'correct' | 'present' | 'absent'

export const ANSWERS: string[] = ANSWERS_RAW.split(' ')
const VALID = new Set<string>(VALID_RAW.split(' '))
for (const w of ANSWERS) VALID.add(w)

export function isValidWord(w: string, extra?: Set<string>): boolean {
  return VALID.has(w) || !!extra?.has(w)
}

/** Standard two-pass scoring: exact matches first, then presents limited by remaining letter counts. */
export function scoreGuess(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array(guess.length).fill('absent')
  const remaining: Record<string, number> = {}
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) marks[i] = 'correct'
    else remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1
  }
  for (let i = 0; i < guess.length; i++) {
    if (marks[i] === 'correct') continue
    const c = guess[i]
    if (remaining[c]) {
      marks[i] = 'present'
      remaining[c]--
    }
  }
  return marks
}

/** Two fixed permutations of the answer list, so daily words don't repeat for a long time. */
const PRIMARY = shuffle(rngFor('fives-primary-v1'), ANSWERS)
const SECONDARY = shuffle(rngFor('fives-secondary-v1'), ANSWERS)

/**
 * Daily answers. Board 1 is the same for every board count (one word a day, no repeats for
 * ~1,200 days); extra boards come from a second rotation and never duplicate within a day.
 */
export function dailyAnswers(dateKey: string, boards: number): string[] {
  const d = Math.max(0, dayNumber(dateKey) - 1)
  const first = PRIMARY[d % PRIMARY.length]
  const out = [first]
  let i = (d * 31) % SECONDARY.length
  while (out.length < boards) {
    const w = SECONDARY[i % SECONDARY.length]
    if (!out.includes(w)) out.push(w)
    i++
  }
  return out
}

export function practiceAnswers(seed: string, boards: number, pool: string[] = ANSWERS): string[] {
  const unique = [...new Set(pool)]
  return shuffle(rngFor('fives-practice', seed), unique).slice(0, Math.min(boards, unique.length))
}

/** Hard mode: revealed hints must be used (single-board rules). Returns an error message or null. */
export function hardModeViolation(guess: string, history: { guess: string; marks: Mark[] }[]): string | null {
  for (const { guess: g, marks } of history) {
    for (let i = 0; i < 5; i++) {
      if (marks[i] === 'correct' && guess[i] !== g[i]) return `Letter ${i + 1} must be ${g[i].toUpperCase()}`
    }
    const need: Record<string, number> = {}
    for (let i = 0; i < 5; i++) if (marks[i] !== 'absent') need[g[i]] = (need[g[i]] ?? 0) + 1
    for (const [c, n] of Object.entries(need)) {
      const have = guess.split('').filter((x) => x === c).length
      if (have < n) return `Guess must contain ${c.toUpperCase()}`
    }
  }
  return null
}

export interface ParOutcome {
  strokes: number
  parDiff: number
  solved: number
}

/**
 * Strokes = guesses used if every board was solved; otherwise the full guess allowance plus a
 * penalty per unsolved board. Par scales with the number of boards, so the comparison is fair:
 * the same diff represents similar skill on 1 board or 16.
 */
export function fivesOutcome(opts: {
  boards: number
  solvedAt: (number | null)[]
  guessesUsed: number
  maxGuesses: number
  par: number
  unsolvedPenalty: number
}): ParOutcome {
  const solved = opts.solvedAt.filter((x) => x != null).length
  const unsolved = opts.boards - solved
  const strokes = unsolved === 0 ? opts.guessesUsed : opts.maxGuesses + unsolved * opts.unsolvedPenalty
  return { strokes, parDiff: strokes - opts.par, solved }
}

/** Combined keyboard state across boards: the best mark seen for a letter. */
export function letterStates(guesses: string[], answer: string): Record<string, Mark> {
  const out: Record<string, Mark> = {}
  const rank = { absent: 0, present: 1, correct: 2 }
  for (const g of guesses) {
    const m = scoreGuess(g, answer)
    for (let i = 0; i < g.length; i++) {
      const prev = out[g[i]]
      if (!prev || rank[m[i]] > rank[prev]) out[g[i]] = m[i]
    }
  }
  return out
}
