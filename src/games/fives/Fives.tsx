import { useCallback, useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { formatDiff, parLabel, pointsFromDiff } from '../../lib/par'
import { fivesPar } from '../../lib/settings'
import { useStored } from '../../lib/storage'
import { useGameState } from '../../lib/useGameState'
import { toast } from '../../components/toast'
import { Segmented } from '../../components/ui'
import type { GameProps } from '../types'
import { ANSWERS, dailyAnswers, fivesOutcome, hardModeViolation, isValidWord, practiceAnswers, scoreGuess, type Mark } from './logic'
import { VALID_RAW } from './words'

interface State {
  boards: number
  pool: 'common' | 'full' | 'custom'
  answers: string[]
  guesses: string[]
}

const BOARD_CHOICES = [1, 2, 4, 5, 8, 16]
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const FULL_POOL = VALID_RAW.split(' ')

const MARK_BG: Record<Mark, string> = {
  correct: 'bg-correct text-white border-transparent',
  present: 'bg-present text-white border-transparent',
  absent: 'bg-absent text-white border-transparent dark:text-ink-2',
}

function emojiNum(n: number) {
  const caps = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟']
  return n <= 10 ? caps[n] : `(${n})`
}

export default function Fives({ mode, dateKey, day, seed, stateKey, settings, onFinish }: GameProps) {
  const fs = settings.fives
  const [customWords] = useStored<string[]>('fives:customWords', [])
  const customSet = useMemo(() => new Set(customWords), [customWords])
  const defaultBoards = mode === 'practice' ? fs.practiceBoards : fs.dailyBoards

  const makeAnswers = useCallback(
    (boards: number, pool: State['pool']) => {
      if (mode !== 'practice') return dailyAnswers(dateKey, boards)
      const list = pool === 'custom' && customWords.length >= 1 ? customWords : pool === 'full' ? FULL_POOL : ANSWERS
      return practiceAnswers(seed, boards, list)
    },
    [mode, dateKey, seed, customWords],
  )

  const [state, setState] = useGameState<State>(stateKey, {
    boards: defaultBoards,
    pool: 'common',
    answers: makeAnswers(defaultBoards, 'common'),
    guesses: [],
  })
  const { boards, answers, guesses } = state
  const started = guesses.length > 0
  const extra = fs.extraGuesses + (settings.difficulty === 'easy' ? 1 : 0)
  const maxGuesses = answers.length + extra
  const hard = (fs.hardMode || settings.difficulty === 'hard') && answers.length === 1
  const par = fivesPar(fs, answers.length)

  const [input, setInput] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [revealRow, setRevealRow] = useState<number | null>(null)
  const [custom, setCustom] = useState('')

  const solvedAt = useMemo(() => answers.map((a) => (guesses.indexOf(a) >= 0 ? guesses.indexOf(a) : null)), [answers, guesses])
  const allSolved = solvedAt.every((x) => x != null)
  const done = allSolved || guesses.length >= maxGuesses
  const outcome = fivesOutcome({ boards: answers.length, solvedAt, guessesUsed: guesses.length, maxGuesses, par, unsolvedPenalty: fs.unsolvedPenalty })

  const setBoards = (n: number) => {
    if (started) return
    const b = Math.max(1, Math.min(32, Math.round(n)))
    setState({ ...state, boards: b, answers: makeAnswers(b, state.pool) })
  }
  const setPool = (p: State['pool']) => {
    if (started) return
    setState({ ...state, pool: p, answers: makeAnswers(state.boards, p) })
  }

  const submit = useCallback(() => {
    if (done) return
    const g = input.toLowerCase()
    const fail = (msg: string) => {
      toast(msg)
      setShakeKey((k) => k + 1)
    }
    if (g.length < 5) return fail('Not enough letters')
    if (!isValidWord(g, customSet)) return fail('Not in word list')
    if (hard) {
      const v = hardModeViolation(g, guesses.map((x) => ({ guess: x, marks: scoreGuess(x, answers[0]) })))
      if (v) return fail(v)
    }
    setRevealRow(guesses.length)
    setState((s) => ({ ...s, guesses: [...s.guesses, g] }))
    setInput('')
  }, [done, input, customSet, hard, guesses, answers, setState])

  const press = useCallback(
    (key: string) => {
      if (done) return
      if (key === 'enter') submit()
      else if (key === 'back') setInput((s) => s.slice(0, -1))
      else if (/^[a-z]$/.test(key)) setInput((s) => (s.length < 5 ? s + key : s))
    },
    [done, submit],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.key === 'Enter') {
        e.preventDefault()
        press('enter')
      } else if (e.key === 'Backspace') press('back')
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  useEffect(() => {
    if (!done) return
    const label = parLabel(outcome.parDiff)
    const head = `${SITE_NAME} Fives #${day}${answers.length > 1 ? ` · ${answers.length} boards` : ''}${mode === 'practice' ? ' (practice)' : ''}`
    const line = `${allSolved ? guesses.length : 'X'}/${maxGuesses} · par ${par} · ${label.name} (${formatDiff(outcome.parDiff)})`
    let body: string
    if (answers.length === 1) {
      body = guesses
        .map((g) => scoreGuess(g, answers[0]).map((m) => (m === 'correct' ? '🟩' : m === 'present' ? '🟨' : '⬜')).join(''))
        .join('\n')
    } else {
      const cells = solvedAt.map((s) => (s == null ? '🟥' : emojiNum(s + 1)))
      const per = answers.length <= 4 ? 2 : 4
      const lines: string[] = []
      for (let i = 0; i < cells.length; i += per) lines.push(cells.slice(i, i + per).join(' '))
      body = lines.join('\n')
    }
    onFinish({
      won: allSolved,
      parDiff: outcome.parDiff,
      points: pointsFromDiff(outcome.parDiff),
      summary: `${outcome.solved}/${answers.length} solved in ${guesses.length} guesses (par ${par})`,
      raw: outcome.strokes,
      lowerIsBetter: true,
      share: `${head}\n${line}\n${body}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  // Keyboard colouring
  const unsolvedIdx = answers.map((_, i) => i).filter((i) => solvedAt[i] == null)
  const keyStates = useMemo(() => {
    const per: Record<string, (Mark | null)[]> = {}
    answers.forEach((a, bi) => {
      const limit = solvedAt[bi] == null ? guesses.length : solvedAt[bi]! + 1
      for (const g of guesses.slice(0, limit)) {
        const marks = scoreGuess(g, a)
        for (let i = 0; i < 5; i++) {
          per[g[i]] ??= Array(answers.length).fill(null)
          const prev = per[g[i]][bi]
          const r = { absent: 0, present: 1, correct: 2 }
          if (prev == null || r[marks[i]] > r[prev]) per[g[i]][bi] = marks[i]
        }
      }
    })
    return per
  }, [answers, guesses, solvedAt])

  const keyLook = (k: string): { cls: string; segs?: (Mark | null)[] } => {
    const st = keyStates[k]
    if (!st) return { cls: 'bg-surface-2 text-ink' }
    const live = (done ? answers.map((_, i) => i) : unsolvedIdx).map((i) => st[i])
    if (answers.length > 1 && answers.length <= 4) {
      const segs = answers.map((_, i) => (solvedAt[i] != null && !done ? null : st[i]))
      return { cls: 'text-ink', segs }
    }
    if (live.some((m) => m === 'correct')) return { cls: MARK_BG.correct }
    if (live.some((m) => m === 'present')) return { cls: MARK_BG.present }
    if (live.length && live.every((m) => m === 'absent')) return { cls: 'bg-surface-2 text-ink-3 opacity-50' }
    return { cls: 'bg-surface-2 text-ink' }
  }

  const n = answers.length
  const minW = n === 1 ? 300 : n === 2 ? 230 : n <= 4 ? 160 : n <= 8 ? 120 : 82
  const showAllRows = n <= 2

  return (
    <div className="flex flex-col gap-4">
      {/* Setup / status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!started ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-2">Boards</span>
            <Segmented options={BOARD_CHOICES.map((b) => ({ value: b, label: b }))} value={BOARD_CHOICES.includes(boards) ? boards : -1} onChange={setBoards} />
            <input
              aria-label="Custom number of boards"
              type="number"
              min={1}
              max={32}
              placeholder="Custom"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && Number(custom) > 0) setBoards(Number(custom))
              }}
              onBlur={() => Number(custom) > 0 && setBoards(Number(custom))}
              className="h-10 w-24 rounded-full border border-line bg-surface px-3 text-sm"
            />
            {mode === 'practice' && (
              <select
                aria-label="Answer list"
                value={state.pool}
                onChange={(e) => setPool(e.target.value as State['pool'])}
                className="h-10 rounded-full border border-line bg-surface px-3 text-sm"
              >
                <option value="common">Common words</option>
                <option value="full">Full dictionary (hard)</option>
                <option value="custom" disabled={customWords.length === 0}>
                  My word list{customWords.length ? ` (${customWords.length})` : ' (empty)'}
                </option>
              </select>
            )}
          </div>
        ) : (
          <div className="text-sm text-ink-2">
            {n} board{n > 1 ? 's' : ''}
            {hard && ' · hard mode'}
          </div>
        )}
        <div className="flex items-center gap-4 text-sm tabular">
          <span>
            <span className="text-ink-2">Par </span>
            <b>{par}</b>
          </span>
          <span>
            <span className="text-ink-2">Guess </span>
            <b>{Math.min(guesses.length + (done ? 0 : 1), maxGuesses)}</b>/{maxGuesses}
          </span>
          {n > 1 && (
            <span>
              <span className="text-ink-2">Solved </span>
              <b>{outcome.solved}</b>/{n}
            </span>
          )}
        </div>
      </div>

      {/* Boards */}
      <div className={`grid justify-center ${n > 4 ? 'gap-2' : 'gap-3'}`} style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${minW}px, 100%), ${n === 1 ? 330 : Math.round(minW * 1.35)}px))` }}>
        {answers.map((answer, bi) => {
          const solved = solvedAt[bi]
          const rows = solved != null ? guesses.slice(0, solved + 1) : guesses
          const active = solved == null && !done
          const empties = showAllRows ? Math.max(0, maxGuesses - rows.length - (active ? 1 : 0)) : 0
          return (
            <div
              key={bi}
              className={`@container rounded-xl p-1.5 transition-opacity ${n > 1 ? 'border border-line' : ''} ${solved != null && !done && n > 1 ? 'opacity-60' : ''} ${n === 1 ? 'mx-auto w-full max-w-[330px]' : ''}`}
            >
              {n > 1 && (
                <div className="mb-1 flex items-center justify-between px-0.5 text-[11px] text-ink-3 tabular">
                  <span>#{bi + 1}</span>
                  {solved != null ? <span className="text-correct font-semibold">✓ {solved + 1}</span> : done ? <span className="text-bad font-semibold">✗</span> : null}
                </div>
              )}
              <div className="flex flex-col gap-[3px]">
                {rows.map((g, ri) => {
                  const marks = scoreGuess(g, answer)
                  const animate = ri === revealRow
                  return (
                    <div key={ri} className="grid grid-cols-5 gap-[3px]">
                      {g.split('').map((c, ci) => (
                        <div
                          key={ci}
                          className={`aspect-square flex items-center justify-center rounded-[5px] border font-bold uppercase ${MARK_BG[marks[ci]]} ${animate ? 'anim-flip' : ''}`}
                          style={{
                            fontSize: 'clamp(9px, 11cqw, 30px)',
                            animationDelay: animate ? `${ci * 90}ms` : undefined,
                            transition: animate ? `background-color 0s linear ${ci * 90 + 240}ms, color 0s linear ${ci * 90 + 240}ms` : undefined,
                          }}
                        >
                          {c}
                        </div>
                      ))}
                    </div>
                  )
                })}
                {active && (
                  <div key={`in-${shakeKey}`} className={`grid grid-cols-5 gap-[3px] ${shakeKey ? 'anim-shake' : ''}`}>
                    {Array.from({ length: 5 }).map((_, ci) => (
                      <div
                        key={ci}
                        className={`aspect-square flex items-center justify-center rounded-[5px] border-2 font-bold uppercase ${input[ci] ? 'border-ink-3 anim-pop' : 'border-line'}`}
                        style={{ fontSize: 'clamp(9px, 11cqw, 30px)' }}
                      >
                        {input[ci] ?? ''}
                      </div>
                    ))}
                  </div>
                )}
                {Array.from({ length: empties }).map((_, ri) => (
                  <div key={`e${ri}`} className="grid grid-cols-5 gap-[3px]">
                    {Array.from({ length: 5 }).map((_, ci) => (
                      <div key={ci} className="aspect-square rounded-[5px] border-2 border-line" />
                    ))}
                  </div>
                ))}
                {done && solved == null && (
                  <div className="mt-1 rounded-[5px] bg-surface-2 py-1 text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink">{answer}</div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {done && (
        <div className="text-center text-sm text-ink-2">
          {allSolved ? 'All boards solved.' : `Out of guesses.`} {n > 1 && <>Answers: {answers.map((a) => a.toUpperCase()).join(', ')}</>}
          {n === 1 && !allSolved && <> The word was <b className="text-ink">{answers[0].toUpperCase()}</b>.</>}
        </div>
      )}

      {/* Keyboard */}
      {!done && (
        <div className="sticky bottom-0 -mx-4 bg-bg/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur sm:mx-0 sm:px-0">
          <div className="mx-auto flex max-w-[560px] flex-col gap-1.5">
            {ROWS.map((row, ri) => (
              <div key={row} className="flex justify-center gap-1.5">
                {ri === 2 && (
                  <button onClick={() => press('enter')} className="h-12 flex-[1.5] rounded-md bg-surface-2 text-xs font-semibold uppercase">
                    Enter
                  </button>
                )}
                {row.split('').map((k) => {
                  const look = keyLook(k)
                  return (
                    <button
                      key={k}
                      onClick={() => press(k)}
                      aria-label={k}
                      className={`relative h-12 flex-1 overflow-hidden rounded-md text-sm font-semibold uppercase transition-colors ${look.segs ? 'bg-surface-2' : look.cls}`}
                    >
                      {look.segs && (
                        <span className={`absolute inset-0 grid ${look.segs.length === 4 ? 'grid-cols-2 grid-rows-2' : look.segs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                          {look.segs.map((m, i) => (
                            <span key={i} className={m === 'correct' ? 'bg-correct' : m === 'present' ? 'bg-present' : m === 'absent' ? 'bg-absent/40' : ''} />
                          ))}
                        </span>
                      )}
                      <span className="relative">{k}</span>
                    </button>
                  )
                })}
                {ri === 2 && (
                  <button onClick={() => press('back')} aria-label="Backspace" className="h-12 flex-[1.5] rounded-md bg-surface-2 text-lg">
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {!started && mode === 'daily' && (
        <p className="text-center text-xs text-ink-3">
          Board count locks after your first guess. Par adjusts to the number of boards, so more boards is not a disadvantage.
        </p>
      )}
    </div>
  )
}
