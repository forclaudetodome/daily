import { useEffect, useMemo } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { COUNTRIES, STATS } from './data'
import { correctOrder, FAIL_STROKES, makeRounds, MAX_ATTEMPTS, RANK_PAR } from './logic'

interface RoundState {
  order: string[]
  attempts: string[][]
}
interface State {
  idx: number
  rounds: RoundState[]
}

const byName = Object.fromEntries(COUNTRIES.map((c) => [c.name, c]))

export default function Rank({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const rounds = useMemo(() => makeRounds(seed), [seed])
  const [state, setState] = useGameState<State>(stateKey, {
    idx: 0,
    rounds: rounds.map((r) => ({ order: r.countries.map((c) => c.name), attempts: [] })),
  })
  const strokesOf = (i: number) => {
    const rs = state.rounds[i]
    const ans = correctOrder(rounds[i])
    const solvedAt = rs.attempts.findIndex((a) => a.every((n, k) => n === ans[k]))
    return solvedAt >= 0 ? solvedAt + 1 : rs.attempts.length >= MAX_ATTEMPTS ? FAIL_STROKES : null
  }
  const finishedRounds = rounds.map((_, i) => strokesOf(i))
  const done = finishedRounds.every((s) => s != null)
  const total = finishedRounds.reduce<number>((s, x) => s + (x ?? 0), 0)
  const i = Math.min(state.idx, rounds.length - 1)
  const round = rounds[i]
  const rs = state.rounds[i]
  const answer = correctOrder(round)
  const last = rs.attempts[rs.attempts.length - 1]
  const locked = (k: number) => !!last && last[k] === answer[k] && rs.order[k] === answer[k]
  const roundOver = finishedRounds[i] != null

  const move = (k: number, dir: -1 | 1) => {
    let j = k + dir
    while (j >= 0 && j < 5 && locked(j)) j += dir
    if (j < 0 || j >= 5 || locked(k)) return
    setState((s) => {
      const rounds2 = s.rounds.slice()
      const order = rounds2[i].order.slice()
      ;[order[k], order[j]] = [order[j], order[k]]
      rounds2[i] = { ...rounds2[i], order }
      return { ...s, rounds: rounds2 }
    })
  }

  const submit = () =>
    setState((s) => {
      const rounds2 = s.rounds.slice()
      rounds2[i] = { ...rounds2[i], attempts: [...rounds2[i].attempts, rounds2[i].order] }
      return { ...s, rounds: rounds2 }
    })

  useEffect(() => {
    if (!done) return
    const parDiff = Math.max(-3, Math.min(5, total - RANK_PAR))
    const lines = rounds.map((r, k) => {
      const ans = correctOrder(r)
      return state.rounds[k].attempts.map((a) => a.map((n, j) => (n === ans[j] ? '🟩' : '⬜')).join('')).join(' ')
    })
    onFinish({
      won: finishedRounds.every((s) => s! < FAIL_STROKES),
      parDiff,
      summary: `${total} strokes over three rounds (par ${RANK_PAR})`,
      raw: total,
      lowerIsBetter: true,
      share: `${SITE_NAME} Rank ${mode === 'practice' ? '(practice)' : `#${day}`}\n${total} · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${lines.join('\n')}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <div className="flex gap-2">
        {rounds.map((r, k) => (
          <button
            key={k}
            onClick={() => (finishedRounds[k] != null || k <= state.idx) && setState((s) => ({ ...s, idx: k }))}
            className={`flex-1 rounded-lg border p-2 text-center text-xs ${k === i ? 'border-accent' : 'border-line'}`}
          >
            <div className="font-medium">{STATS[r.stat].label}</div>
            <div className="text-ink-3 tabular">{finishedRounds[k] != null ? `${finishedRounds[k]} stroke${finishedRounds[k] === 1 ? '' : 's'}` : '…'}</div>
          </button>
        ))}
      </div>
      <div className="text-center">
        <div className="text-xs uppercase tracking-[0.14em] text-ink-3">Highest to lowest</div>
        <h2 className="text-xl font-semibold">{STATS[round.stat].label}</h2>
        <p className="text-xs text-ink-3">
          Attempt {Math.min(rs.attempts.length + (roundOver ? 0 : 1), MAX_ATTEMPTS)}/{MAX_ATTEMPTS} · approximate figures, c. 2023
        </p>
      </div>
      <ol className="flex flex-col gap-2">
        {(roundOver ? answer : rs.order).map((name, k) => {
          const c = byName[name]
          const ok = roundOver ? rs.attempts[rs.attempts.length - 1]?.[k] === name : locked(k)
          return (
            <li key={name} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${ok ? 'border-transparent bg-correct text-white' : 'border-line bg-surface'}`}>
              <span className="w-4 text-xs tabular opacity-70">{k + 1}</span>
              <span className="text-xl" aria-hidden>
                {c.flag}
              </span>
              <span className="flex-1 font-medium">{c.name}</span>
              {roundOver ? (
                <span className="text-xs tabular opacity-80">{STATS[round.stat].fmt(c[round.stat])}</span>
              ) : (
                !ok && (
                  <span className="flex gap-1">
                    <button aria-label={`Move ${c.name} up`} onClick={() => move(k, -1)} className="h-8 w-8 rounded-lg bg-surface-2 text-sm">
                      ↑
                    </button>
                    <button aria-label={`Move ${c.name} down`} onClick={() => move(k, 1)} className="h-8 w-8 rounded-lg bg-surface-2 text-sm">
                      ↓
                    </button>
                  </span>
                )
              )}
            </li>
          )
        })}
      </ol>
      {!roundOver ? (
        <Button variant="primary" size="lg" onClick={submit}>
          Check order
        </Button>
      ) : (
        !done && (
          <Button variant="primary" size="lg" onClick={() => setState((s) => ({ ...s, idx: Math.min(rounds.length - 1, i + 1) }))}>
            {finishedRounds[i]! < FAIL_STROKES ? 'Solved!' : 'Out of attempts.'} Next round →
          </Button>
        )
      )}
      {rs.attempts.length > 0 && !roundOver && <p className="text-center text-xs text-ink-2">{last.filter((n, k) => n === answer[k]).length} of 5 in the right place. Green rows are locked.</p>}
    </div>
  )
}
