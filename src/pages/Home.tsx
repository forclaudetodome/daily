import { useEffect, useMemo, useState } from 'react'
import { GameCard, GameGlyph } from '../components/GameCard'
import { Logo, SectionTitle, Stat } from '../components/ui'
import { dailyLineup, GAMES, visibleGames } from '../games/registry'
import { dayNumber, formatLong, msUntilReset, todayKey } from '../lib/date'
import { formatDiff, parLabel, TONE_CLASS } from '../lib/par'
import { bestStreak, currentStreak, dailyResult, useResults } from '../lib/results'
import { linkProps } from '../lib/router'
import { useSettings } from '../lib/settings'
import { daySummary } from '../lib/summary'

function useCountdown() {
  const [ms, setMs] = useState(() => msUntilReset())
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilReset()), 1000)
    return () => clearInterval(t)
  }, [])
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Home() {
  const today = todayKey()
  const results = useResults()
  const [settings] = useSettings()
  const countdown = useCountdown()
  const lineup = dailyLineup(settings)
  const summary = daySummary(results, today, lineup.map((g) => g.id))
  const pct = summary.total ? summary.completed / summary.total : 0
  const fav = (id: string) => settings.favourites.includes(id)
  const ordered = [...lineup].sort((a, b) => Number(fav(b.id)) - Number(fav(a.id)))

  const played = useMemo(() => new Set(results.map((r) => r.gameId)), [results])
  const discover = visibleGames(settings).filter((g) => !played.has(g.id)).slice(0, 3)
  const allDaily = results.filter((r) => r.mode === 'daily')
  const avgDiff = allDaily.length ? allDaily.reduce((s, r) => s + r.parDiff, 0) / allDaily.length : null
  const notInLineup = GAMES.filter((g) => !lineup.includes(g) && !settings.hidden.includes(g.id))

  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="flex flex-col items-start gap-5 pt-8 pb-8 sm:flex-row sm:items-end sm:justify-between sm:pt-10">
        <div>
          <Logo size="lg" />
          <p className="mt-4 text-lg font-medium">{formatLong(today)}</p>
          <p className="text-sm text-ink-2 tabular">
            Challenge #{dayNumber(today)} · new puzzles in {countdown} (UK time)
          </p>
        </div>
        <div className="card w-full p-5 sm:w-80">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium">Today</span>
            <span className="text-sm text-ink-2 tabular">
              {summary.completed}/{summary.total} played
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-correct transition-[width] duration-500" style={{ width: `${pct * 100}%` }} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Points" value={summary.points} />
            <Stat label="To par" value={summary.completed ? formatDiff(summary.parDiff) : '–'} />
            <Stat label="Streak" value={currentStreak(results)} />
          </div>
          {summary.best && (
            <p className="mt-3 text-xs text-ink-2">
              Best today: {lineup.find((g) => g.id === summary.best!.gameId)?.name},{' '}
              <span className={TONE_CLASS[parLabel(summary.best.parDiff).tone]}>{parLabel(summary.best.parDiff).name.toLowerCase()}</span>
            </p>
          )}
          {summary.completed === summary.total && summary.total > 0 && <p className="mt-3 text-xs font-medium text-correct">Everything done for today. See you tomorrow.</p>}
        </div>
      </section>

      <section className="pb-10">
        <SectionTitle action={<a {...linkProps('/games')} className="text-xs text-ink-2 hover:text-ink">All games →</a>}>Today's games</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ordered.map((g) => (
            <GameCard key={g.id} game={g} result={dailyResult(results, g.id, today)} favourite={fav(g.id)} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 pb-10 sm:grid-cols-2">
        <div className="card p-5">
          <SectionTitle action={<a {...linkProps('/stats')} className="text-xs text-ink-2 hover:text-ink">Details →</a>}>Your record</SectionTitle>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Current streak" value={currentStreak(results)} />
            <Stat label="Best streak" value={bestStreak(results)} />
            <Stat label="Daily games" value={allDaily.length} />
            <Stat label="Avg to par" value={avgDiff == null ? '–' : (avgDiff > 0 ? '+' : '') + avgDiff.toFixed(1)} />
          </div>
        </div>
        <div className="card p-5">
          <SectionTitle>Discover</SectionTitle>
          {discover.length ? (
            <ul className="space-y-2">
              {discover.map((g) => (
                <li key={g.id}>
                  <a {...linkProps(`/play/${g.id}?mode=practice`)} className="flex items-center gap-3 rounded-lg p-1 hover:bg-surface-2">
                    <GameGlyph game={g} size={32} />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{g.name}</span>
                      <span className="block truncate text-xs text-ink-2">{g.tagline}</span>
                    </span>
                    <span className="ml-auto text-xs text-accent">Try</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2 text-sm text-ink-2">
              <p>You've tried every game. Make something new:</p>
              <a {...linkProps('/create')} className="inline-block font-medium text-accent">
                Create a Rarity round →
              </a>
            </div>
          )}
          {notInLineup.length > 0 && <p className="mt-3 text-xs text-ink-3">{notInLineup.length} more game(s) outside your daily set in Settings.</p>}
        </div>
      </section>
    </div>
  )
}
