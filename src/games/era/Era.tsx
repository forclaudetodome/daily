import { useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { eraEvents, eraParDiff, eraScore, formatYear } from './logic'

interface State {
  idx: number
  guesses: (number | null)[]
  startedAt: number | null
}

export default function Era({ seed, day, mode, stateKey, settings, onFinish }: GameProps) {
  const events = useMemo(() => eraEvents(seed, mode !== 'practice'), [seed, mode])
  const [state, setState] = useGameState<State>(stateKey, { idx: 0, guesses: [], startedAt: null })
  const limit = settings.difficulty === 'easy' ? 45 : settings.difficulty === 'hard' ? 20 : 30
  const [val, setVal] = useState(1900)
  const [bc, setBc] = useState(false)
  const [now, setNow] = useState(Date.now())
  const done = state.guesses.length >= events.length
  const reveal = state.guesses.length > state.idx ? state.idx : null
  const ev = events[state.idx]
  const left = state.startedAt ? Math.max(0, limit - Math.floor((now - state.startedAt) / 1000)) : limit
  const total = state.guesses.reduce<number>((s, g, i) => s + eraScore(g, events[i].year), 0)

  useEffect(() => {
    if (!state.startedAt || done || reveal != null) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [state.startedAt, done, reveal])

  const lockIn = (g: number | null) => {
    setState((s) => (s.guesses.length > s.idx ? s : { ...s, guesses: [...s.guesses, g], startedAt: null }))
  }

  useEffect(() => {
    if (state.startedAt && left === 0 && !done && reveal == null) lockIn(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  useEffect(() => {
    if (!done) return
    const parDiff = eraParDiff(total)
    const line = state.guesses.map((g, i) => {
      const s = eraScore(g, events[i].year)
      return s >= 90 ? '🟩' : s >= 60 ? '🟨' : s >= 25 ? '🟧' : '⬛'
    })
    onFinish({
      won: true,
      parDiff,
      points: Math.round(total / 7),
      summary: `${total}/700 across seven events`,
      raw: total,
      share: `${SITE_NAME} Era ${mode === 'practice' ? '(practice)' : `#${day}`}\n${total}/700 · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${line.join('')}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const guessValue = bc ? -Math.abs(val) : val

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex items-center justify-between text-sm tabular">
        <span className="text-ink-2">
          Moment <b className="text-ink">{Math.min(state.idx + 1, 7)}</b>/7
        </span>
        <span>
          <span className="text-ink-2">Score </span>
          <b>{total}</b>
        </span>
      </div>

      {reveal != null && !done && (
        <RevealCard year={events[reveal].year} text={events[reveal].text} guess={state.guesses[reveal]} onNext={() => setState((s) => ({ ...s, idx: s.idx + 1 }))} />
      )}

      {!done && reveal == null && ev && (
        <div className="card flex flex-col gap-5 p-6 anim-fade-up" key={state.idx}>
          <p className="text-center text-xl font-medium leading-snug">{ev.text}</p>
          {!state.startedAt ? (
            <Button variant="primary" size="lg" onClick={() => setState((s) => ({ ...s, startedAt: Date.now() }))}>
              Start the clock ({limit}s)
            </Button>
          ) : (
            <>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className={`h-full transition-[width] duration-300 ${left <= 5 ? 'bg-bad' : 'bg-accent'}`} style={{ width: `${(left / limit) * 100}%` }} />
              </div>
              <div className="flex items-center justify-center gap-2">
                <Button size="sm" onClick={() => setVal((v) => Math.max(1, v - 10))} aria-label="Minus ten years">
                  −10
                </Button>
                <Button size="sm" onClick={() => setVal((v) => Math.max(1, v - 1))} aria-label="Minus one year">
                  −1
                </Button>
                <input
                  inputMode="numeric"
                  aria-label="Year"
                  value={val}
                  onChange={(e) => setVal(Math.min(4000, Number(e.target.value.replace(/\D/g, '')) || 0))}
                  onKeyDown={(e) => e.key === 'Enter' && val > 0 && lockIn(guessValue)}
                  className="h-14 w-32 rounded-xl border border-line bg-surface text-center text-3xl font-semibold tabular"
                />
                <Button size="sm" onClick={() => setVal((v) => v + 1)} aria-label="Plus one year">
                  +1
                </Button>
                <Button size="sm" onClick={() => setVal((v) => v + 10)} aria-label="Plus ten years">
                  +10
                </Button>
              </div>
              <input type="range" min={1} max={2026} value={bc ? 1 : Math.min(2026, val)} onChange={(e) => { setBc(false); setVal(Number(e.target.value)) }} aria-label="Year slider" />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-ink-2">
                  <input type="checkbox" checked={bc} onChange={(e) => setBc(e.target.checked)} className="accent-[var(--accent)]" /> BC
                </label>
                <span className={`text-sm tabular ${left <= 5 ? 'text-bad' : 'text-ink-2'}`}>{left}s</span>
              </div>
              <Button variant="primary" size="lg" disabled={val <= 0} onClick={() => lockIn(guessValue)}>
                Lock in {formatYear(guessValue)}
              </Button>
            </>
          )}
        </div>
      )}

      {done && (
        <ul className="card divide-y divide-line">
          {events.map((e, i) => (
            <li key={i} className="flex items-center gap-3 p-3 text-sm">
              <span className="w-16 shrink-0 font-semibold tabular">{formatYear(e.year)}</span>
              <span className="flex-1">{e.text}</span>
              <span className="w-20 shrink-0 text-right text-xs text-ink-2 tabular">
                {state.guesses[i] == null ? 'no guess' : formatYear(state.guesses[i]!)} · <b className="text-ink">{eraScore(state.guesses[i], e.year)}</b>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function RevealCard({ year, text, guess, onNext }: { year: number; text: string; guess: number | null; onNext: () => void }) {
  const s = eraScore(guess, year)
  return (
    <div className="card flex flex-col items-center gap-2 p-6 text-center anim-fade-up">
      <p className="text-sm text-ink-2">{text}</p>
      <div className="text-4xl font-bold tabular">{formatYear(year)}</div>
      <p className="text-sm">
        {guess == null ? 'Time ran out.' : `You said ${formatYear(guess)}, ${Math.abs(guess - year)} year${Math.abs(guess - year) === 1 ? '' : 's'} out.`} <b>+{s}</b>
      </p>
      <Button variant="primary" className="mt-2" onClick={onNext}>
        Next →
      </Button>
    </div>
  )
}
