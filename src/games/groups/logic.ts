import { rngFor, shuffle, type Rng } from '../../lib/rng'
import { GROUPS, type GroupDef } from './data'

export interface PuzzleGroup {
  level: 1 | 2 | 3 | 4
  name: string
  words: string[]
}

function pickGroup(rng: Rng, level: number, chosen: GroupDef[]): { def: GroupDef; words: string[] } | null {
  const taken = new Set(chosen.flatMap((g) => g.words))
  for (const def of shuffle(
    rng,
    GROUPS.filter((g) => g.level === level),
  )) {
    if (chosen.some((c) => c.name === def.name)) continue
    // Words of this group must not appear in any already-chosen group's candidates, and vice versa.
    const usable = def.words.filter((w) => !taken.has(w))
    if (usable.length < 4) continue
    const words = shuffle(rng, usable).slice(0, 4)
    return { def, words }
  }
  return null
}

/** Build a puzzle: one group per difficulty level, 16 unique words, no word valid for two chosen groups. */
export function makePuzzle(seed: string): PuzzleGroup[] {
  for (let attempt = 0; attempt < 50; attempt++) {
    const rng = rngFor('groups', seed, attempt)
    const chosen: GroupDef[] = []
    const out: PuzzleGroup[] = []
    let ok = true
    for (const level of [1, 2, 3, 4] as const) {
      const p = pickGroup(rng, level, chosen)
      if (!p) {
        ok = false
        break
      }
      // Re-check: chosen words must not sit in the new group's candidates either.
      const newSet = new Set(p.def.words)
      if (out.some((g) => g.words.some((w) => newSet.has(w)))) {
        ok = false
        break
      }
      chosen.push(p.def)
      out.push({ level, name: p.def.name, words: p.words })
    }
    if (ok) return out
  }
  throw new Error('Could not build a Groups puzzle')
}

export function checkGuess(puzzle: PuzzleGroup[], guess: string[]): { group?: PuzzleGroup; oneAway: boolean } {
  for (const g of puzzle) {
    const hits = guess.filter((w) => g.words.includes(w)).length
    if (hits === 4) return { group: g, oneAway: false }
  }
  return { oneAway: puzzle.some((g) => guess.filter((w) => g.words.includes(w)).length === 3) }
}

/** Par = 1 mistake. Perfect = birdie; perfect with the hardest group first = eagle. Failing = +3 or worse. */
export function groupsParDiff(mistakes: number, solvedOrder: number[], won: boolean): number {
  if (!won) return 3 + Math.max(0, 2 - solvedOrder.length)
  if (mistakes === 0 && solvedOrder[0] === 4) return -2
  return mistakes - 1
}
