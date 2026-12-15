import type { GameResult } from './results'

export interface DaySummary {
  completed: number
  total: number
  points: number
  parDiff: number
  best?: GameResult
}

export function daySummary(results: GameResult[], dateKey: string, lineupIds: string[]): DaySummary {
  const day = results.filter((r) => r.mode === 'daily' && r.dateKey === dateKey && lineupIds.includes(r.gameId))
  const best = day.slice().sort((a, b) => a.parDiff - b.parDiff || b.points - a.points)[0]
  return {
    completed: day.length,
    total: lineupIds.length,
    points: day.reduce((s, r) => s + r.points, 0),
    parDiff: day.reduce((s, r) => s + r.parDiff, 0),
    best,
  }
}

export interface GameStats {
  played: number
  won: number
  winPct: number
  avgParDiff: number | null
  avgPoints: number | null
  best?: GameResult
  distribution: Record<string, number>
}

export function gameStats(results: GameResult[], gameId?: string, modes: GameResult['mode'][] = ['daily', 'archive']): GameStats {
  const rs = results.filter((r) => (!gameId || r.gameId === gameId) && modes.includes(r.mode))
  const won = rs.filter((r) => r.won).length
  const dist: Record<string, number> = {}
  for (const r of rs) {
    const k = r.parDiff <= -2 ? '≤−2' : r.parDiff >= 3 ? '≥+3' : r.parDiff === 0 ? 'E' : r.parDiff > 0 ? `+${r.parDiff}` : `−${-r.parDiff}`
    dist[k] = (dist[k] ?? 0) + 1
  }
  const best = rs.slice().sort((a, b) => a.parDiff - b.parDiff || (a.lowerIsBetter ? a.raw - b.raw : b.raw - a.raw))[0]
  return {
    played: rs.length,
    won,
    winPct: rs.length ? Math.round((won / rs.length) * 100) : 0,
    avgParDiff: rs.length ? rs.reduce((s, r) => s + r.parDiff, 0) / rs.length : null,
    avgPoints: rs.length ? rs.reduce((s, r) => s + r.points, 0) / rs.length : null,
    best,
    distribution: dist,
  }
}
