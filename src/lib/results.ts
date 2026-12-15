import { addDays, todayKey } from './date'
import { load, save, useStored } from './storage'

export type Mode = 'daily' | 'practice' | 'archive'

/** One finished game. Shape is backend-ready: a future account system can sync these rows. */
export interface GameResult {
  id: string
  gameId: string
  dateKey: string
  mode: Mode
  won: boolean
  /** Normalised 0–100 points, used for combined daily scores. */
  points: number
  /** Strokes relative to par (negative is better). */
  parDiff: number
  /** Game-specific headline, e.g. "5/9 guesses" or "£412 profit". */
  summary: string
  /** Raw game score for personal bests (higher is better unless lowerIsBetter). */
  raw: number
  lowerIsBetter?: boolean
  share: string
  at: number
  variant?: string
}

const KEY = 'results'

export function allResults(): GameResult[] {
  return load<GameResult[]>(KEY, [])
}

export function useResults(): GameResult[] {
  return useStored<GameResult[]>(KEY, [])[0]
}

/**
 * Record a finished game. `uid` identifies the puzzle (game + mode + seed), so a result is
 * recorded once and never overwritten: reloading a finished daily cannot change its score.
 */
export function recordResult(r: Omit<GameResult, 'id' | 'at'>, uid: string): GameResult {
  const results = allResults()
  const existing = results.find((x) => x.id === uid)
  if (existing) return existing
  if (r.mode === 'daily') {
    const sameDay = results.find((x) => x.mode === 'daily' && x.gameId === r.gameId && x.dateKey === r.dateKey)
    if (sameDay) return sameDay
  }
  const full: GameResult = { ...r, id: uid, at: Date.now() }
  save(KEY, [...results, full])
  return full
}

export function dailyResult(results: GameResult[], gameId: string, dateKey: string): GameResult | undefined {
  return results.find((r) => r.mode === 'daily' && r.gameId === gameId && r.dateKey === dateKey)
}

export function clearPractice() {
  save(
    KEY,
    allResults().filter((r) => r.mode === 'daily'),
  )
}

/** Days (London) with at least one daily completion, counting back from today (or yesterday if today is empty). */
export function currentStreak(results: GameResult[], gameId?: string, today = todayKey()): number {
  const days = new Set(results.filter((r) => r.mode === 'daily' && (!gameId || r.gameId === gameId)).map((r) => r.dateKey))
  let d = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export function bestStreak(results: GameResult[], gameId?: string): number {
  const days = [...new Set(results.filter((r) => r.mode === 'daily' && (!gameId || r.gameId === gameId)).map((r) => r.dateKey))].sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/** Consecutive daily wins for one game, most recent first. */
export function winStreak(results: GameResult[], gameId: string): number {
  const daily = results.filter((r) => r.mode === 'daily' && r.gameId === gameId).sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
  let n = 0
  for (const r of daily) {
    if (!r.won) break
    n++
  }
  return n
}

export function exportResultsCsv(results: GameResult[]): string {
  const cols: (keyof GameResult)[] = ['dateKey', 'gameId', 'mode', 'won', 'points', 'parDiff', 'raw', 'summary', 'variant', 'at']
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [cols.join(','), ...results.map((r) => cols.map((c) => esc(c === 'at' ? new Date(r.at).toISOString() : r[c])).join(','))].join('\n')
}
