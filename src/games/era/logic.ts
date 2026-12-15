import { dayNumber } from '../../lib/date'
import { rngFor, shuffle } from '../../lib/rng'
import { EVENTS, type EraEvent } from './events'

const BUCKETS: [number, number][] = [
  [-4000, 999],
  [1000, 1599],
  [1600, 1799],
  [1800, 1899],
  [1900, 1959],
  [1960, 1999],
  [2000, 2100],
]

const PERMS = BUCKETS.map(([a, b], i) =>
  shuffle(
    rngFor('era-bucket', i),
    EVENTS.filter((e) => e.year >= a && e.year <= b),
  ),
)

/** Seven events, one from each era, in a shuffled order. Daily rotation walks each era's list. */
export function eraEvents(seed: string, daily: boolean): EraEvent[] {
  const picks = PERMS.map((perm, i) => {
    if (daily) return perm[(dayNumber(seed) - 1 + perm.length * 100) % perm.length]
    const r = rngFor('era-practice', seed, i)
    return perm[Math.floor(r() * perm.length)]
  })
  return shuffle(rngFor('era-order', seed), picks)
}

/** Tolerance widens for older events: ~8 years for the 1960s, ~45 for 1066, ~90 for Caesar. */
export function eraTolerance(year: number): number {
  return 6 + 0.04 * Math.max(0, 2026 - year)
}

export function eraScore(guess: number | null, year: number): number {
  if (guess == null) return 0
  const k = eraTolerance(year)
  return Math.round(100 * Math.exp(-0.5 * ((guess - year) / k) ** 2))
}

export function eraParDiff(total: number): number {
  return Math.max(-3, Math.min(4, Math.round((420 - total) / 50)))
}

export function formatYear(y: number): string {
  return y < 0 ? `${-y} BC` : `${y}`
}
