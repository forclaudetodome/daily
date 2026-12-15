import { rngFor, shuffle, type Rng } from '../../lib/rng'
import { COUNTRIES, STATS, type Country, type StatKey } from './data'

export interface RankRound {
  stat: StatKey
  countries: Country[] // in display (shuffled) order
}

function separated(stat: StatKey, sorted: Country[]): boolean {
  const s = STATS[stat]
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i][stat]
    const b = sorted[i + 1][stat]
    if (s.minRatio && a / b < s.minRatio) return false
    if (s.minGap && a - b < s.minGap) return false
  }
  return true
}

function makeRound(rng: Rng, stat: StatKey): RankRound {
  for (let t = 0; t < 500; t++) {
    const pick = shuffle(rng, COUNTRIES).slice(0, 5)
    const sorted = pick.slice().sort((a, b) => b[stat] - a[stat])
    if (separated(stat, sorted)) {
      // Avoid display order equal to the answer
      let disp = shuffle(rng, pick)
      if (disp.every((c, i) => c === sorted[i])) disp = disp.reverse()
      return { stat, countries: disp }
    }
  }
  throw new Error('no round')
}

export function makeRounds(seed: string): RankRound[] {
  const rng = rngFor('rank', seed)
  const stats = shuffle(rng, ['pop', 'area', 'gdp', 'life'] as StatKey[]).slice(0, 3)
  return stats.map((s) => makeRound(rng, s))
}

export function correctOrder(r: RankRound): string[] {
  return r.countries
    .slice()
    .sort((a, b) => b[r.stat] - a[r.stat])
    .map((c) => c.name)
}

export const MAX_ATTEMPTS = 4
export const FAIL_STROKES = 6
export const RANK_PAR = 9
