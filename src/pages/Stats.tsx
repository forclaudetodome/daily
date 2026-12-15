import { useState } from 'react'
import { GameGlyph } from '../components/GameCard'
import { Button, SectionTitle, Segmented, Stat } from '../components/ui'
import { dailyLineup, GAME_BY_ID, GAMES } from '../games/registry'
import { addDays, formatShort, todayKey } from '../lib/date'
import { formatDiff, parLabel, TONE_CLASS } from '../lib/par'
import { bestStreak, currentStreak, exportResultsCsv, useResults, winStreak, type GameResult } from '../lib/results'
import { download } from '../lib/share'
import { useSettings } from '../lib/settings'
import { daySummary, gameStats } from '../lib/summary'

const DIST_KEYS = ['≤−2', '−1', 'E', '+1', '+2', '≥+3']

function Distribution({ dist }: { dist: Record<string, number> }) {
  const max = Math.max(1, ...DIST_KEYS.map((k) => dist[k] ?? 0))
  return (
    <div className="space-y-1">
      {DIST_KEYS.map((k) => (
        <div key={k} className="flex items-center gap-2 text-xs tabular">
          <span className="w-8 text-right text-ink-2">{k}</span>
          <div className="h-4 flex-1 rounded bg-surface-2">
            <div className="flex h-full min-w-[18px] items-center justify-end rounded bg-accent px-1 text-[10px] text-accent-ink" style={{ width: `${((dist[k] ?? 0) / max) * 100}%` }}>
              {dist[k] ?? 0}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function Heatmap({ results, lineupSize }: { results: GameResult[]; lineupSize: number }) {
  const today = todayKey()
  const days = Array.from({ length: 84 }, (_, i) => addDays(today, i - 83))
  const counts = new Map<string, number>()
  for (const r of results) if (r.mode === 'daily') counts.set(r.dateKey, (counts.get(r.dateKey) ?? 0) + 1)
  return (
    <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto" aria-label="Daily activity, last 12 weeks">
      {days.map((d) => {
        const c = counts.get(d) ?? 0
        const f = Math.min(1, c / Math.max(1, lineupSize))
        return (
          <div
            key={d}
            title={`${formatShort(d)}: ${c} game${c === 1 ? '' : 's'}`}
            className="h-3.5 w-3.5 rounded-[3px]"
            style={{ background: c ? `color-mix(in srgb, var(--c-correct) ${25 + f * 75}%, var(--surface-2))` : 'var(--surface-2)' }}
          />
        )
      })}
    </div>
  )
}

export default function Stats() {
  const results = useResults()
  const [settings] = useSettings()
  const [scope, setScope] = useState<'daily' | 'all'>('daily')
  const today = todayKey()
  const lineup = dailyLineup(settings)
  const sum = daySummary(results, today, lineup.map((g) => g.id))
  const modes: GameResult['mode'][] = scope === 'daily' ? ['daily', 'archive'] : ['daily', 'archive', 'practice']
  const overall = gameStats(results, undefined, modes)
  const history = results.filter((r) => modes.includes(r.mode)).sort((a, b) => b.at - a.at).slice(0, 40)

  const exportJson = () => download(`daily-stats-${today}.json`, JSON.stringify(results, null, 2), 'application/json')
  const exportCsv = () => download(`daily-stats-${today}.csv`, exportResultsCsv(results), 'text/csv')

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Statistics</h1>
          <p className="mt-1 text-sm text-ink-2">Stored on this device. Export any time.</p>
        </div>
        <div className="flex gap-2">
          <Segmented
            options={[
              { value: 'daily' as const, label: 'Daily' },
              { value: 'all' as const, label: 'Incl. practice' },
            ]}
            value={scope}
            onChange={setScope}
          />
        </div>
      </div>

      <section className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <SectionTitle>Today</SectionTitle>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <Stat label="Completed" value={`${sum.completed}/${sum.total}`} />
            <Stat label="Total points" value={sum.points} />
            <Stat label="vs combined par" value={sum.completed ? formatDiff(sum.parDiff) : '–'} />
            <Stat label="Best" value={sum.best ? GAME_BY_ID[sum.best.gameId]?.name : '–'} hint={sum.best ? parLabel(sum.best.parDiff).name : undefined} />
            <Stat label="Streak" value={currentStreak(results)} hint={`best ${bestStreak(results)}`} />
          </div>
        </div>
        <div className="card p-5">
          <SectionTitle>Last 12 weeks</SectionTitle>
          <Heatmap results={results} lineupSize={lineup.length} />
        </div>
      </section>

      <section className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <SectionTitle>Overall</SectionTitle>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Games played" value={overall.played} />
            <Stat label="Completed (won)" value={overall.won} />
            <Stat label="Win rate" value={`${overall.winPct}%`} />
            <Stat label="Average points" value={overall.avgPoints == null ? '–' : overall.avgPoints.toFixed(0)} />
          </div>
        </div>
        <div className="card p-5">
          <SectionTitle>Results vs par</SectionTitle>
          <Distribution dist={overall.distribution} />
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle>By game</SectionTitle>
        <div className="overflow-x-auto rounded-[var(--radius)] border border-line bg-surface">
          <table className="w-full text-sm tabular">
            <thead className="text-left text-xs text-ink-2">
              <tr className="border-b border-line">
                <th className="p-3 font-medium">Game</th>
                <th className="p-3 font-medium">Played</th>
                <th className="p-3 font-medium">Win %</th>
                <th className="p-3 font-medium">Avg to par</th>
                <th className="p-3 font-medium">Best</th>
                <th className="p-3 font-medium">Streak</th>
              </tr>
            </thead>
            <tbody>
              {GAMES.map((g) => {
                const st = gameStats(results, g.id, modes)
                return (
                  <tr key={g.id} className="border-b border-line last:border-0">
                    <td className="p-3">
                      <span className="flex items-center gap-2">
                        <GameGlyph game={g} size={24} />
                        {g.name}
                      </span>
                    </td>
                    <td className="p-3">{st.played}</td>
                    <td className="p-3">{st.played ? `${st.winPct}%` : '–'}</td>
                    <td className="p-3">{st.avgParDiff == null ? '–' : (st.avgParDiff > 0 ? '+' : '') + st.avgParDiff.toFixed(1)}</td>
                    <td className="p-3">{st.best ? <span className={TONE_CLASS[parLabel(st.best.parDiff).tone]}>{st.best.summary}</span> : '–'}</td>
                    <td className="p-3">
                      {currentStreak(results, g.id)}
                      <span className="text-ink-3"> · {winStreak(results, g.id)} wins</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          action={
            <div className="flex gap-2">
              <Button size="sm" onClick={exportCsv}>
                Export CSV
              </Button>
              <Button size="sm" onClick={exportJson}>
                Export JSON
              </Button>
            </div>
          }
        >
          History
        </SectionTitle>
        {history.length ? (
          <ul className="divide-y divide-line rounded-[var(--radius)] border border-line bg-surface">
            {history.map((r) => {
              const g = GAME_BY_ID[r.gameId]
              const l = parLabel(r.parDiff)
              return (
                <li key={r.id} className="flex items-center gap-3 p-3 text-sm">
                  {g && <GameGlyph game={g} size={28} />}
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">
                      {g?.name ?? r.gameId} <span className="text-xs font-normal text-ink-3">{r.mode === 'daily' ? formatShort(r.dateKey) : r.mode}</span>
                    </div>
                    <div className="truncate text-xs text-ink-2">{r.summary}</div>
                  </div>
                  <span className={`shrink-0 text-xs font-semibold ${TONE_CLASS[l.tone]}`}>
                    {l.name} ({formatDiff(r.parDiff)})
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">Nothing yet. Play today's games and your results appear here.</p>
        )}
      </section>
    </div>
  )
}
