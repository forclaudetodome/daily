import { useEffect, useMemo, useRef, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { acceptable, CHAIN_PAR, makeChain } from './logic'

interface State {
  solved: (string | null)[] // per index (only hidden ones used)
  revealed: number[] // letters revealed per index (first letter is free)
  wrong: number
}

export default function Chain({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const chain = useMemo(() => makeChain(seed), [seed])
  const [state, setState] = useGameState<State>(stateKey, {
    solved: chain.map((w, i) => (i === 0 || i === chain.length - 1 ? w : null)),
    revealed: chain.map(() => 1),
    wrong: 0,
  })
  const [val, setVal] = useState('')
  const [shake, setShake] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const active = state.solved.findIndex((s) => s == null)
  const done = active === -1
  const reveals = state.revealed.reduce((s, r, i) => s + (i === 0 || i === chain.length - 1 ? 0 : r - 1), 0)
  const strokes = reveals + state.wrong

  const guess = () => {
    if (done || !val.trim()) return
    if (acceptable(chain, active, val)) {
      const w = val.trim().toLowerCase().replace(/\s+/g, '')
      setState((s) => ({ ...s, solved: s.solved.map((x, i) => (i === active ? w : x)) }))
    } else {
      setState((s) => ({ ...s, wrong: s.wrong + 1 }))
      setShake((k) => k + 1)
    }
    setVal('')
    ref.current?.focus()
  }

  const revealLetter = () => {
    if (done) return
    setState((s) => {
      const revealed = s.revealed.slice()
      revealed[active] += 1
      const solved = s.solved.slice()
      if (revealed[active] >= chain[active].length) solved[active] = chain[active]
      return { ...s, revealed, solved }
    })
  }

  useEffect(() => {
    if (!done) return
    const parDiff = Math.max(-2, Math.min(5, strokes - CHAIN_PAR))
    onFinish({
      won: true,
      parDiff,
      summary: `Chain complete · ${reveals} letter${reveals === 1 ? '' : 's'} revealed, ${state.wrong} wrong guess${state.wrong === 1 ? '' : 'es'}`,
      raw: strokes,
      lowerIsBetter: true,
      share: `${SITE_NAME} Chain ${mode === 'practice' ? '(practice)' : `#${day}`}\n${chain[0].toUpperCase()} → … → ${chain[chain.length - 1].toUpperCase()}\n${strokes} stroke${strokes === 1 ? '' : 's'} · ${parLabel(parDiff).name} (${formatDiff(parDiff)})`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      <div className="flex justify-between text-sm tabular text-ink-2">
        <span>
          Strokes <b className="text-ink">{strokes}</b> · par {CHAIN_PAR}
        </span>
        <span>
          {state.solved.filter(Boolean).length - 2}/{chain.length - 2} links
        </span>
      </div>
      <ol className="flex flex-col items-center">
        {chain.map((w, i) => {
          const sol = state.solved[i]
          const isActive = i === active
          return (
            <li key={i} className="flex flex-col items-center">
              {i > 0 && (
                <span className="my-1 text-[11px] uppercase tracking-wider text-ink-3">
                  {state.solved[i - 1] && sol ? `${state.solved[i - 1]}${sol}` : '│'}
                </span>
              )}
              <div
                key={isActive ? `a${shake}` : i}
                className={`flex h-12 min-w-[180px] items-center justify-center gap-1 rounded-xl px-4 text-lg font-bold uppercase tracking-[0.18em] ${
                  sol ? (i === 0 || i === chain.length - 1 ? 'bg-ink text-bg' : 'bg-correct text-white anim-pop') : isActive ? `border-2 border-accent ${shake ? 'anim-shake' : ''}` : 'border border-line text-ink-3'
                }`}
              >
                {sol ??
                  w
                    .split('')
                    .map((c, j) => (j < state.revealed[i] ? c : '·'))
                    .join('')}
              </div>
            </li>
          )
        })}
      </ol>
      {!done && (
        <>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              guess()
            }}
          >
            <input
              ref={ref}
              autoFocus
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder={`Word starting with ${chain[active].slice(0, state.revealed[active]).toUpperCase()}`}
              aria-label="Next link"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-base uppercase"
            />
            <Button variant="primary" size="lg" type="submit">
              Link
            </Button>
          </form>
          <Button variant="ghost" onClick={revealLetter}>
            Reveal a letter (+1)
          </Button>
        </>
      )}
    </div>
  )
}
