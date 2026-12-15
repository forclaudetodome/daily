import { useCallback, useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { toast } from '../../components/toast'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { cipherParDiff, CIPHER_PAR, feedback, makeCode } from './logic'

interface State {
  guesses: string[]
  crossed: string[]
}

export default function Cipher({ seed, day, mode, stateKey, settings, onFinish }: GameProps) {
  const code = useMemo(() => makeCode(seed), [seed])
  const max = settings.difficulty === 'easy' ? 12 : settings.difficulty === 'hard' ? 8 : 10
  const [state, setState] = useGameState<State>(stateKey, { guesses: [], crossed: [] })
  const [input, setInput] = useState('')
  const [noteMode, setNoteMode] = useState(false)
  const won = state.guesses.includes(code)
  const done = won || state.guesses.length >= max

  const submit = useCallback(() => {
    if (done) return
    if (input.length !== 4) return toast('Enter four digits')
    if (new Set(input).size !== 4) return toast('Digits must all be different')
    if (state.guesses.includes(input)) return toast('Already tried')
    setState((s) => ({ ...s, guesses: [...s.guesses, input] }))
    setInput('')
  }, [done, input, state.guesses, setState])

  const press = useCallback(
    (k: string) => {
      if (done) return
      if (k === 'enter') return submit()
      if (k === 'back') return setInput((s) => s.slice(0, -1))
      if (noteMode) {
        setState((s) => ({ ...s, crossed: s.crossed.includes(k) ? s.crossed.filter((x) => x !== k) : [...s.crossed, k] }))
        return
      }
      setInput((s) => (s.length < 4 && !s.includes(k) ? s + k : s))
    },
    [done, submit, noteMode, setState],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Enter') press('enter')
      else if (e.key === 'Backspace') press('back')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  useEffect(() => {
    if (!done) return
    const parDiff = cipherParDiff(state.guesses.length, won, max)
    const rows = state.guesses.map((g) => {
      const f = feedback(g, code)
      return '🟢'.repeat(f.exact) + '🟡'.repeat(f.near) + '⚪'.repeat(4 - f.exact - f.near)
    })
    onFinish({
      won,
      parDiff,
      summary: won ? `Cracked in ${state.guesses.length} guesses (par ${CIPHER_PAR})` : `Not cracked; the code was ${code}`,
      raw: won ? state.guesses.length : max + 1,
      lowerIsBetter: true,
      share: `${SITE_NAME} Cipher ${mode === 'practice' ? '(practice)' : `#${day}`}\n${won ? state.guesses.length : 'X'}/${max} · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${rows.join('\n')}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4">
      <div className="flex justify-between text-sm text-ink-2 tabular">
        <span>
          Par <b className="text-ink">{CIPHER_PAR}</b>
        </span>
        <span>
          Guess <b className="text-ink">{Math.min(state.guesses.length + 1, max)}</b>/{max}
        </span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {state.guesses.map((g, i) => {
          const f = feedback(g, code)
          return (
            <li key={i} className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2 anim-fade-up">
              <span className="w-5 text-xs text-ink-3 tabular">{i + 1}</span>
              <span className="flex gap-1.5">
                {g.split('').map((d, j) => (
                  <span key={j} className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-xl font-bold tabular">
                    {d}
                  </span>
                ))}
              </span>
              <span className="ml-auto grid grid-cols-2 gap-1" aria-label={`${f.exact} exact, ${f.near} misplaced`}>
                {Array.from({ length: 4 }).map((_, k) => (
                  <span key={k} className={`h-3 w-3 rounded-full ${k < f.exact ? 'bg-correct' : k < f.exact + f.near ? 'border-2 border-present' : 'bg-surface-2'}`} />
                ))}
              </span>
            </li>
          )
        })}
        {!done && (
          <li className="flex items-center gap-3 rounded-xl border-2 border-dashed border-line px-3 py-2">
            <span className="w-5 text-xs text-ink-3 tabular">{state.guesses.length + 1}</span>
            <span className="flex gap-1.5">
              {Array.from({ length: 4 }).map((_, j) => (
                <span key={j} className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-xl font-bold tabular">
                  {input[j] ?? ''}
                </span>
              ))}
            </span>
          </li>
        )}
      </ul>
      {done && (
        <div className="text-center text-sm">
          The code was <b className="tracking-widest">{code}</b>.
        </div>
      )}
      {!done && (
        <>
          <div className="grid grid-cols-5 gap-1.5">
            {'1234567890'.split('').map((d) => {
              const x = state.crossed.includes(d)
              return (
                <button key={d} onClick={() => press(d)} className={`h-12 rounded-lg text-lg font-semibold tabular ${x ? 'bg-surface-2 text-ink-3 line-through' : 'bg-surface-2 text-ink'} ${noteMode ? 'ring-1 ring-present' : ''}`}>
                  {d}
                </button>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <Button onClick={() => setNoteMode(!noteMode)} aria-pressed={noteMode} className={noteMode ? '!border-present' : ''}>
              {noteMode ? 'Notes on' : 'Notes'}
            </Button>
            <Button onClick={() => press('back')}>⌫</Button>
            <Button variant="primary" onClick={() => press('enter')}>
              Enter
            </Button>
          </div>
          <p className="text-center text-xs text-ink-3">● right digit, right place · ○ right digit, wrong place. Notes mode crosses digits out.</p>
        </>
      )}
    </div>
  )
}
