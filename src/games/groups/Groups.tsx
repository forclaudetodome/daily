import { useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { toast } from '../../components/toast'
import { formatDiff, parLabel } from '../../lib/par'
import { rngFor, shuffle } from '../../lib/rng'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { checkGuess, groupsParDiff, makePuzzle } from './logic'

const LEVEL_BG = ['', 'bg-[var(--g1)]', 'bg-[var(--g2)]', 'bg-[var(--g3)]', 'bg-[var(--g4)]']
const LEVEL_EMOJI = ['', '🟨', '🟩', '🟦', '🟪']
const MAX_MISTAKES = 4

interface State {
  order: string[]
  solved: number[] // levels in solve order
  guesses: string[][]
  mistakes: number
}

export default function Groups({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const puzzle = useMemo(() => makePuzzle(seed), [seed])
  const [state, setState] = useGameState<State>(stateKey, {
    order: shuffle(
      rngFor('groups-order', seed),
      puzzle.flatMap((g) => g.words),
    ),
    solved: [],
    guesses: [],
    mistakes: 0,
  })
  const [sel, setSel] = useState<string[]>([])
  const [shake, setShake] = useState(0)
  const won = state.solved.length === 4
  const lost = state.mistakes >= MAX_MISTAKES
  const done = won || lost
  const solvedGroups = state.solved.map((l) => puzzle.find((g) => g.level === l)!)
  const remaining = state.order.filter((w) => !solvedGroups.some((g) => g.words.includes(w)))

  const toggle = (w: string) => {
    if (done) return
    setSel((s) => (s.includes(w) ? s.filter((x) => x !== w) : s.length < 4 ? [...s, w] : s))
  }

  const submit = () => {
    if (sel.length !== 4 || done) return
    const key = sel.slice().sort().join('|')
    if (state.guesses.some((g) => g.slice().sort().join('|') === key)) return toast('Already guessed')
    const res = checkGuess(puzzle, sel)
    setState((s) => {
      const guesses = [...s.guesses, sel]
      if (res.group) {
        const solved = [...s.solved, res.group.level]
        // Auto-solve the last group when three are found.
        if (solved.length === 3) solved.push(puzzle.find((g) => !solved.includes(g.level))!.level)
        return { ...s, guesses, solved }
      }
      return { ...s, guesses, mistakes: s.mistakes + 1 }
    })
    if (res.group) setSel([])
    else {
      setShake((k) => k + 1)
      toast(res.oneAway ? 'One away…' : 'Not quite')
    }
  }

  useEffect(() => {
    if (!done) return
    const parDiff = groupsParDiff(state.mistakes, state.solved, won)
    const grid = state.guesses.map((g) => g.map((w) => LEVEL_EMOJI[puzzle.find((p) => p.words.includes(w))!.level]).join('')).join('\n')
    onFinish({
      won,
      parDiff,
      summary: won ? `Solved with ${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'}` : `Found ${state.solved.length} of 4 groups`,
      raw: won ? state.mistakes : 4 + (4 - state.solved.length),
      lowerIsBetter: true,
      share: `${SITE_NAME} Groups ${mode === 'practice' ? '(practice)' : `#${day}`}\n${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${grid}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const shown = done ? puzzle.slice().sort((a, b) => state.solved.indexOf(a.level) - state.solved.indexOf(b.level) || a.level - b.level) : solvedGroups

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <p className="text-center text-sm text-ink-2">Create four groups of four.</p>
      <div className="flex flex-col gap-2">
        {(done ? shown : solvedGroups).map((g) => (
          <div key={g.level} className={`anim-fade-up flex flex-col items-center justify-center rounded-xl px-3 py-3 text-center text-[#1b1b1f] ${LEVEL_BG[g.level]} ${done && !state.solved.includes(g.level) ? 'opacity-70' : ''}`}>
            <div className="text-sm font-bold uppercase tracking-wide">{g.name}</div>
            <div className="text-sm">{g.words.join(', ')}</div>
          </div>
        ))}
        {!done && (
          <div key={shake} className={`grid grid-cols-4 gap-2 ${shake ? 'anim-shake' : ''}`}>
            {remaining.map((w) => {
              const on = sel.includes(w)
              return (
                <button
                  key={w}
                  onClick={() => toggle(w)}
                  aria-pressed={on}
                  className={`flex aspect-[5/4] items-center justify-center rounded-xl px-1 text-center font-bold uppercase leading-tight transition-colors sm:aspect-[2/1] ${on ? 'bg-ink text-bg' : 'bg-surface-2 text-ink hover:bg-line'}`}
                  style={{ fontSize: w.length > 9 ? 'clamp(9px, 2.4vw, 13px)' : 'clamp(11px, 3.2vw, 16px)' }}
                >
                  {w}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {!done && (
        <>
          <div className="flex items-center justify-center gap-2 text-sm text-ink-2">
            Mistakes remaining
            {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full ${i < MAX_MISTAKES - state.mistakes ? 'bg-ink-2' : 'bg-line'}`} />
            ))}
          </div>
          <div className="flex justify-center gap-2">
            <Button onClick={() => setState((s) => ({ ...s, order: shuffle(rngFor(Math.random()), s.order) }))}>Shuffle</Button>
            <Button onClick={() => setSel([])} disabled={!sel.length}>
              Deselect
            </Button>
            <Button variant="primary" onClick={submit} disabled={sel.length !== 4}>
              Submit
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
