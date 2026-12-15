import { useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { makeQuestions, oddsParDiff, oddsScore } from './logic'

interface State {
  guesses: number[]
  idx: number
}

export default function Odds({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const qs = useMemo(() => makeQuestions(seed), [seed])
  const [state, setState] = useGameState<State>(stateKey, { guesses: [], idx: 0 })
  const [v, setV] = useState(50)
  const done = state.guesses.length >= qs.length
  const reveal = state.guesses.length > state.idx ? state.idx : null
  const total = state.guesses.reduce((s, g, i) => s + oddsScore(g, qs[i].p), 0)
  const q = qs[state.idx]

  useEffect(() => {
    if (!done) return
    const parDiff = oddsParDiff(total)
    const line = state.guesses.map((g, i) => {
      const s = oddsScore(g, qs[i].p)
      return s >= 90 ? '🎯' : s >= 60 ? '🟩' : s >= 30 ? '🟨' : '🟥'
    })
    onFinish({
      won: true,
      parDiff,
      points: Math.round(total / 5),
      summary: `${total}/500 across five questions`,
      raw: total,
      share: `${SITE_NAME} Odds ${mode === 'practice' ? '(practice)' : `#${day}`}\n${total}/500 · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${line.join('')}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex justify-between text-sm tabular">
        <span className="text-ink-2">
          Question <b className="text-ink">{Math.min(state.idx + 1, 5)}</b>/5
        </span>
        <span>
          <span className="text-ink-2">Score </span>
          <b>{total}</b>
        </span>
      </div>
      {!done && q && (
        <div className="card flex flex-col gap-5 p-6" key={state.idx}>
          <p className="text-lg font-medium leading-snug">{q.text}</p>
          {reveal == null ? (
            <>
              <div className="text-center text-5xl font-bold tabular">{v}%</div>
              <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Your probability estimate" />
              <div className="flex justify-between text-xs text-ink-3">
                <span>impossible</span>
                <span>even</span>
                <span>certain</span>
              </div>
              <Button variant="primary" size="lg" onClick={() => setState((s) => (s.guesses.length > s.idx ? s : { ...s, guesses: [...s.guesses, v] }))}>
                Lock in {v}%
              </Button>
            </>
          ) : (
            <div className="anim-fade-up flex flex-col gap-3">
              <div className="relative h-8 rounded-full bg-surface-2">
                <span className="absolute top-1/2 h-5 w-1 -translate-y-1/2 rounded bg-ink-2" style={{ left: `${state.guesses[reveal]}%` }} title="Your guess" />
                <span className="absolute top-1/2 h-7 w-1.5 -translate-y-1/2 rounded bg-accent" style={{ left: `${qs[reveal].p * 100}%` }} title="Exact answer" />
              </div>
              <div className="text-center">
                <span className="text-3xl font-bold tabular">{(qs[reveal].p * 100).toFixed(1)}%</span>
                <span className="ml-2 text-sm text-ink-2">
                  you said {state.guesses[reveal]}% · <b className="text-ink">+{oddsScore(state.guesses[reveal], qs[reveal].p)}</b>
                </span>
              </div>
              <p className="text-sm text-ink-2">{qs[reveal].explain}</p>
              <Button
                variant="primary"
                onClick={() => {
                  setV(50)
                  setState((s) => ({ ...s, idx: s.idx + 1 }))
                }}
              >
                Next →
              </Button>
            </div>
          )}
        </div>
      )}
      {done && (
        <ul className="card divide-y divide-line">
          {qs.map((q, i) => (
            <li key={i} className="p-4 text-sm">
              <p>{q.text}</p>
              <p className="mt-1 text-xs text-ink-2">
                Answer {(q.p * 100).toFixed(1)}% · you said {state.guesses[i]}% · <b className="text-ink">{oddsScore(state.guesses[i], q.p)}</b>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
