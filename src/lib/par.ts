/**
 * The universal PAR system. Every game reports a result relative to par as an integer
 * `parDiff` (negative is better, like golf strokes). Games with continuous scores map
 * their performance to par through thresholds.
 */

export interface ParLabel {
  name: string
  short: string
  tone: 'great' | 'good' | 'even' | 'meh' | 'bad'
}

export function parLabel(diff: number): ParLabel {
  if (diff <= -3) return { name: 'Albatross', short: `${diff}`, tone: 'great' }
  if (diff === -2) return { name: 'Eagle', short: '−2', tone: 'great' }
  if (diff === -1) return { name: 'Birdie', short: '−1', tone: 'good' }
  if (diff === 0) return { name: 'Par', short: 'E', tone: 'even' }
  if (diff === 1) return { name: 'Bogey', short: '+1', tone: 'meh' }
  if (diff === 2) return { name: 'Double bogey', short: '+2', tone: 'bad' }
  return { name: diff === 3 ? 'Triple bogey' : `${diff} over`, short: `+${diff}`, tone: 'bad' }
}

export function formatDiff(diff: number): string {
  if (diff === 0) return 'E'
  return diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`
}

/**
 * Map a 0–100 performance percentage to a par difference.
 * `bands` are the minimum percentages for eagle, birdie, par, bogey, double bogey.
 */
export function diffFromPercent(pct: number, bands: [number, number, number, number, number]): number {
  const [eagle, birdie, par, bogey, dbl] = bands
  if (pct >= eagle) return -2
  if (pct >= birdie) return -1
  if (pct >= par) return 0
  if (pct >= bogey) return 1
  if (pct >= dbl) return 2
  return 3
}

/** Points (0–100) from a par difference, used for the combined daily score. */
export function pointsFromDiff(diff: number): number {
  return Math.max(0, Math.min(100, 70 - diff * 12))
}

export const TONE_CLASS: Record<ParLabel['tone'], string> = {
  great: 'text-[var(--c-correct)]',
  good: 'text-[var(--c-correct)]',
  even: 'text-[var(--ink)]',
  meh: 'text-[var(--c-present)]',
  bad: 'text-[var(--c-bad)]',
}
