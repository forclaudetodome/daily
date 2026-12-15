import { useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { differences, makeSequences, NEXT_PAR } from './logic'

interface State {
  idx: number
  tries: number[][] // guesses per sequence
}

export default function Next({ seed, day, mode, stateKey, settings, onFinish }: GameProps) {
  const seqs = useMemo(() => makeSequences(seed, settings.difficulty === 'hard'), [seed, settings.difficulty])
  const [state, setState] = useGameState<State>(stateKey, { idx: 0, tries: seqs.map(() => []) })
  const [val, setVal] = useState('')
  const answerOf = (i: number) => seqs[i].terms[seqs[i].terms.length - 1]
  const statusOf = (i: number): 'open' | 'first' | 'second' | 'miss' => {
    const t = state.tries[i]
    if (t[0] === answerOf(i)) return 'first'
    if (t[1] === answerOf(i)) return 'second'
    return t.length >= 2 ? 'miss' : 'open'
  }
  const strokes = seqs.reduce((s, _, i) => s + ({ open: 0, first: 0, second: 1, miss: 2 } as const)[statusOf(i)], 0)
  const done = seqs.every((_, i) => statusOf(i) !== 'open')
  const i = state.idx
  const seq = seqs[i]
  const st = statusOf(i)
  const shown = seq.terms.slice(0, -1)

  const submit = () => {
    const n = Number(val.trim())
    if (!val.trim() || !Number.isFinite(n) || st !== 'open') return
    setState((s) => ({ ...s, tries: s.tries.map((t, k) => (k === i ? [...t, n] : t)) }))
    setVal('')
  }

  useEffect(() => {
    if (!done) return
    const parDiff = Math.max(-2, Math.min(5, strokes - NEXT_PAR))
    const line = seqs.map((_, k) => ({ first: '🟩', second: '🟨', miss: '🟥', open: '⬜' })[statusOf(k)]).join('')
    onFinish({
      won: seqs.every((_, k) => statusOf(k) !== 'miss'),
      parDiff,
      summary: `${strokes} stroke${strokes === 1 ? '' : 's'} over five sequences (par ${NEXT_PAR})`,
      raw: strokes,
      lowerIsBetter: true,
      share: `${SITE_NAME} Next ${mode === 'practice' ? '(practice)' : `#${day}`}\n${line} · ${parLabel(parDiff).name} (${formatDiff(parDiff)})`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex gap-2">
        {seqs.map((_, k) => {
          const s = statusOf(k)
          return (
            <button
              key={k}
              onClick={() => setState((x) => ({ ...x, idx: k }))}
              className={`h-2 flex-1 rounded-full ${s === 'first' ? 'bg-correct' : s === 'second' ? 'bg-present' : s === 'miss' ? 'bg-bad' : k === i ? 'bg-ink-3' : 'bg-surface-2'}`}
              aria-label={`Sequence ${k + 1}`}
            />
          )
        })}
      </div>
      <div className="card flex flex-col gap-5 p-6" key={i}>
        <div className="text-xs uppercase tracking-[0.14em] text-ink-3">
          Sequence {i + 1} of 5 · {['warm-up', 'steady', 'steady', 'tricky', 'hard'][i]}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-2xl font-semibold tabular">
          {shown.map((t, k) => (
            <span key={k} className="rounded-lg bg-surface-2 px-3 py-1.5">
              {t}
            </span>
          ))}
          <span className={`rounded-lg px-3 py-1.5 ${st === 'open' ? 'border-2 border-dashed border-accent text-ink-3' : st === 'miss' ? 'bg-bad text-white' : 'bg-correct text-white'}`}>{st === 'open' ? '?' : answerOf(i)}</span>
        </div>
        {state.tries[i].length === 1 && st === 'open' && (
          <div className="anim-fade-up text-sm text-ink-2">
            Not {state.tries[i][0]}. Hint, the gaps between terms: <span className="font-mono text-ink">{differences(shown).join(', ')}</span>
          </div>
        )}
        {st === 'open' ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <input
              autoFocus
              inputMode="numeric"
              value={val}
              onChange={(e) => setVal(e.target.value.replace(/[^\d-]/g, ''))}
              placeholder="Next number"
              aria-label="Next number"
              className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-lg tabular"
            />
            <Button variant="primary" size="lg" type="submit" disabled={!val}>
              Guess ({2 - state.tries[i].length} left)
            </Button>
          </form>
        ) : (
          <div className="anim-fade-up flex items-center justify-between gap-3">
            <p className="text-sm">
              <b>{st === 'first' ? 'First try!' : st === 'second' ? 'Got it on the second try.' : 'Missed.'}</b> <span className="text-ink-2">{seq.rule}</span>
            </p>
            {!done && i < seqs.length - 1 && (
              <Button variant="primary" onClick={() => setState((x) => ({ ...x, idx: x.idx + 1 }))}>
                Next →
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
