import { useEffect, useMemo, useRef, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { toast } from '../../components/toast'
import { formatDiff, parLabel } from '../../lib/par'
import { linkProps } from '../../lib/router'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import {
  allRounds,
  dailyRound,
  findRound,
  matchAnswer,
  MODES,
  neededAnswers,
  rarityFromShare,
  rarityParDiff,
  sortedByCommon,
  typicalRarity,
  type RarityMode,
  type RarityRound,
} from './logic'

interface Entry {
  input: string
  answer: string | null
  player: 0 | 1
  dup?: boolean
}

interface State {
  phase: 'setup' | 'playing' | 'done'
  round: RarityRound | null
  mode: RarityMode
  entries: Entry[]
  lives: [number, number]
  turn: 0 | 1
  endsAt?: number
}

function livesFor(round: RarityRound, mode: RarityMode, easy: boolean) {
  const base = mode === 'single' ? 2 : round.difficulty === 'easy' ? 4 : 3
  return base + (easy ? 1 : 0)
}

function bar(r: number) {
  const n = Math.round(r / 20)
  return '🟪'.repeat(n) + '⬜'.repeat(5 - n)
}

export default function Rarity({ mode: gameMode, day, stateKey, dateKey, settings, variant, onFinish }: GameProps) {
  const easy = settings.difficulty === 'easy'
  const initialRound = gameMode === 'practice' ? findRound(variant) ?? null : dailyRound(dateKey)
  const [state, setState] = useGameState<State>(stateKey, {
    phase: gameMode === 'practice' ? 'setup' : 'playing',
    round: initialRound,
    mode: 'classic',
    entries: [],
    lives: initialRound ? [livesFor(initialRound, 'classic', easy), livesFor(initialRound, 'classic', easy)] : [3, 3],
    turn: 0,
  })

  if (state.phase === 'setup' || !state.round) {
    return (
      <Setup
        preselect={state.round?.id ?? variant}
        onStart={(round, mode) => {
          const l = livesFor(round, mode, easy)
          setState({
            phase: 'playing',
            round,
            mode,
            entries: [],
            lives: [l, l],
            turn: 0,
            endsAt: mode === 'timed' ? Date.now() + (easy ? 90 : 60) * 1000 : undefined,
          })
        }}
      />
    )
  }
  return <Play state={state} setState={setState} day={day} gameMode={gameMode} onFinish={onFinish} />
}

function Setup({ preselect, onStart }: { preselect?: string; onStart: (r: RarityRound, m: RarityMode) => void }) {
  const rounds = useMemo(() => allRounds(), [])
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | undefined>(preselect ?? rounds[0]?.id)
  const [mode, setMode] = useState<RarityMode>('classic')
  const list = rounds.filter((r) => `${r.prompt} ${r.topic ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const chosen = rounds.find((r) => r.id === sel)
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_280px]">
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="Search rounds"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-10 flex-1 rounded-full border border-line bg-surface px-4 text-sm"
          />
          <a {...linkProps('/create')} className="text-sm font-medium text-accent">
            + New round
          </a>
        </div>
        <ul className="mt-3 max-h-[52vh] divide-y divide-line overflow-y-auto">
          {list.map((r) => (
            <li key={r.id}>
              <button onClick={() => setSel(r.id)} className={`flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left ${sel === r.id ? 'bg-surface-2' : 'hover:bg-surface-2/60'}`}>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r.prompt}</span>
                  <span className="block text-xs text-ink-2">
                    {r.topic ?? 'Custom'} · {r.answers.length} answers · {r.difficulty}
                    {r.custom && ' · yours'}
                  </span>
                </span>
                {sel === r.id && <span className="text-accent">●</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="card flex flex-col gap-3 p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">Mode</div>
        {MODES.map((m) => (
          <label key={m.id} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${mode === m.id ? 'border-accent' : 'border-line'}`}>
            <input type="radio" name="mode" className="mt-1 accent-[var(--accent)]" checked={mode === m.id} onChange={() => setMode(m.id)} />
            <span>
              <span className="block text-sm font-medium">{m.name}</span>
              <span className="block text-xs text-ink-2">{m.desc}</span>
            </span>
          </label>
        ))}
        <Button variant="primary" size="lg" disabled={!chosen} onClick={() => chosen && onStart(chosen, mode)}>
          Start
        </Button>
      </div>
    </div>
  )
}

function Play({
  state,
  setState,
  day,
  gameMode,
  onFinish,
}: {
  state: State
  setState: (v: State | ((p: State) => State)) => void
  day: number
  gameMode: GameProps['mode']
  onFinish: GameProps['onFinish']
}) {
  const round = state.round!
  const { mode, entries } = state
  const need = neededAnswers(mode)
  const versus = mode === 'versus'
  const [input, setInput] = useState('')
  const [now, setNow] = useState(Date.now())
  const [last, setLast] = useState<Entry | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const ranked = useMemo(() => sortedByCommon(round), [round])

  const valid = (p: 0 | 1) => entries.filter((e) => e.answer && !e.dup && e.player === p)
  const scoreOf = (p: 0 | 1) => valid(p).reduce((s, e) => s + rarityFromShare(round.answers.find((a) => a.name === e.answer)!.share), 0)
  const playerDone = (p: 0 | 1) => state.lives[p] <= 0 || (mode !== 'timed' && valid(p).length >= need)
  const timeLeft = state.endsAt ? Math.max(0, Math.ceil((state.endsAt - now) / 1000)) : null
  const over = state.phase === 'done' || (versus ? playerDone(0) && playerDone(1) : playerDone(0) || timeLeft === 0)

  useEffect(() => {
    if (!state.endsAt || over) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [state.endsAt, over])

  useEffect(() => {
    if (over && state.phase !== 'done') setState((s) => ({ ...s, phase: 'done' }))
  }, [over, state.phase, setState])

  useEffect(() => {
    if (state.phase !== 'done') return
    const score = scoreOf(0)
    const parDiff = versus ? 0 : rarityParDiff(score, round, mode)
    const mine = valid(0).map((e) => rarityFromShare(round.answers.find((a) => a.name === e.answer)!.share))
    const label = parLabel(parDiff)
    const head = `${SITE_NAME} Rarity ${gameMode === 'practice' ? `· ${MODES.find((m) => m.id === mode)!.name}` : `#${day}`}\n${round.prompt}`
    const body = versus ? `P1 ${scoreOf(0)} – P2 ${scoreOf(1)}` : `${mine.map((r) => `${bar(r)} ${r}`).join('\n')}\nTotal ${score} · ${label.name} (${formatDiff(parDiff)})`
    onFinish({
      won: versus ? scoreOf(0) >= scoreOf(1) : mine.length >= Math.min(need, mode === 'timed' ? 1 : need),
      parDiff,
      points: versus ? 50 : Math.min(100, Math.round(score / need)),
      summary: versus ? `Versus: P1 ${scoreOf(0)} – P2 ${scoreOf(1)}` : `${score} pts from ${mine.length} answer${mine.length === 1 ? '' : 's'} · ${round.prompt}`,
      raw: score,
      share: `${head}\n${body}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase])

  const submit = () => {
    const text = input.trim()
    if (!text || over) return
    const p = state.turn
    const match = matchAnswer(round, text)
    const dup = !!match && entries.some((e) => e.answer === match.name && !e.dup)
    const entry: Entry = { input: text, answer: match?.name ?? null, player: p, dup }
    setLast(entry)
    setInput('')
    if (dup) {
      toast(`${match!.name} has already been given`)
      return
    }
    setState((s) => {
      const lives = [...s.lives] as [number, number]
      if (!match) {
        if (mode === 'timed' && s.endsAt) return { ...s, entries: [...s.entries, entry], endsAt: s.endsAt - 5000 }
        lives[p] -= 1
      }
      let turn = s.turn
      if (versus) {
        const other = (1 - p) as 0 | 1
        const nextEntries = [...s.entries, entry]
        const otherValid = nextEntries.filter((e) => e.answer && !e.dup && e.player === other).length
        if (lives[other] > 0 && otherValid < need) turn = other
      }
      return { ...s, entries: [...s.entries, entry], lives, turn }
    })
    inputRef.current?.focus()
  }

  const lastAns = last?.answer ? round.answers.find((a) => a.name === last.answer) : null
  const lastRank = lastAns ? ranked.findIndex((a) => a.name === lastAns.name) + 1 : 0
  const givenNames = new Set(entries.filter((e) => e.answer && !e.dup).map((e) => e.answer!))
  const typical = Math.round(typicalRarity(round))

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">
          {MODES.find((m) => m.id === mode)!.name} · {round.answers.length} valid answers · {round.difficulty}
        </div>
        <h2 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">{round.prompt}</h2>
        {round.source !== 'data' && (
          <p className="mt-2 text-xs text-ink-3" title={round.method}>
            Rarity values are {round.source === 'manual' ? 'set by hand' : round.source === 'estimated' ? 'estimated by the built-in model' : 'AI-estimated'}, not measured.
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-6 text-sm tabular">
        {versus ? (
          ([0, 1] as const).map((p) => (
            <div key={p} className={`rounded-xl px-4 py-2 text-center ${state.turn === p && !over ? 'bg-surface-2 ring-1 ring-accent' : ''}`}>
              <div className="text-xs text-ink-2">Player {p + 1}</div>
              <div className="text-xl font-semibold">{scoreOf(p)}</div>
              <div className="text-xs text-ink-3">
                {valid(p).length}/{need} · {'♥'.repeat(Math.max(0, state.lives[p]))}
              </div>
            </div>
          ))
        ) : (
          <>
            <span>
              <span className="text-ink-2">Score </span>
              <b className="text-lg">{scoreOf(0)}</b>
            </span>
            <span>
              <span className="text-ink-2">Answers </span>
              <b>{valid(0).length}</b>
              {mode !== 'timed' && `/${need}`}
            </span>
            {timeLeft != null ? (
              <span className={timeLeft <= 10 ? 'text-bad' : ''}>
                <span className="text-ink-2">Time </span>
                <b>{timeLeft}s</b>
              </span>
            ) : (
              <span aria-label={`${state.lives[0]} lives`} className="text-bad">
                {'♥'.repeat(Math.max(0, state.lives[0]))}
                <span className="text-line">{'♥'.repeat(Math.max(0, 5 - state.lives[0]))}</span>
              </span>
            )}
          </>
        )}
      </div>

      {!over && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <input
            ref={inputRef}
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={versus ? `Player ${state.turn + 1}, your answer` : 'Type an answer'}
            aria-label="Your answer"
            autoComplete="off"
            autoCapitalize="words"
            className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-base"
          />
          <Button variant="primary" size="lg" type="submit">
            Submit
          </Button>
        </form>
      )}

      {last && !over && (
        <div key={entries.length} className="anim-fade-up text-center text-sm">
          {last.dup ? (
            <span className="text-ink-2">Already given. No penalty.</span>
          ) : lastAns ? (
            <span>
              <b>{lastAns.name}</b> is valid: rarity <b>{rarityFromShare(lastAns.share)}</b>. It's the #{lastRank} most common of {ranked.length} answers.
            </span>
          ) : (
            <span className="text-bad">"{last.input}" isn't on the list.{mode === 'timed' ? ' −5 seconds.' : ' −1 life.'}</span>
          )}
        </div>
      )}

      {/* Strip chart: every answer as a tick from common (left) to rare (right) */}
      <div aria-hidden className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
        {ranked.map((a, i) => {
          const r = rarityFromShare(a.share)
          const mine = givenNames.has(a.name)
          const show = mine || over
          return (
            <span
              key={a.name}
              title={show ? `${a.name}: ${r}` : undefined}
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${mine ? 'z-10 h-4 w-4 bg-accent ring-2 ring-bg' : 'h-2 w-[3px] bg-ink-3/50'}`}
              style={{ left: `${r}%`, marginTop: mine ? 0 : ((i % 3) - 1) * 4 }}
            />
          )
        })}
        <span className="absolute -bottom-3 left-0 text-[10px] text-ink-3">common</span>
        <span className="absolute -bottom-3 text-[10px] text-ink-3" style={{ left: `${typical}%` }}>
          typical
        </span>
        <span className="absolute -bottom-3 right-0 text-[10px] text-ink-3">rare</span>
      </div>

      {entries.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {entries.map((e, i) => {
            const a = e.answer ? round.answers.find((x) => x.name === e.answer) : null
            const r = a ? rarityFromShare(a.share) : 0
            return (
              <li key={i} className="flex items-center gap-3 rounded-lg bg-surface px-3 py-2 text-sm">
                {versus && <span className="text-xs text-ink-3">P{e.player + 1}</span>}
                <span className={`flex-1 ${a && !e.dup ? '' : 'text-ink-3 line-through'}`}>{a?.name ?? e.input}</span>
                {a && !e.dup && (
                  <>
                    <span className="hidden text-xs text-ink-3 sm:inline">~{a.share}% would say this</span>
                    <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full bg-accent" style={{ width: `${r}%` }} />
                    </span>
                    <b className="w-8 text-right tabular">{r}</b>
                  </>
                )}
                {e.dup && <span className="text-xs text-ink-3">repeat</span>}
                {!a && <span className="text-xs text-bad">invalid</span>}
              </li>
            )
          })}
        </ul>
      )}

      {over && <Reveal round={round} given={givenNames} />}
    </div>
  )
}

function Reveal({ round, given }: { round: RarityRound; given: Set<string> }) {
  const [all, setAll] = useState(false)
  const ranked = sortedByCommon(round)
  const rarestOpen = ranked.filter((a) => !given.has(a.name)).slice(-3).reverse()
  const shown = all ? ranked : ranked.slice(0, 10)
  return (
    <section className="card p-5">
      <h3 className="font-semibold">All answers, most to least common</h3>
      <p className="mt-1 text-xs text-ink-2">
        Some of the rarest you could have given: {rarestOpen.map((a) => a.name).join(', ')}.
      </p>
      <ol className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {shown.map((a, i) => (
          <li key={a.name} className={`flex items-center gap-2 ${given.has(a.name) ? 'font-semibold text-accent' : ''}`}>
            <span className="w-6 text-right text-xs text-ink-3 tabular">{i + 1}</span>
            <span className="flex-1 truncate">{a.name}</span>
            <span className="text-xs tabular text-ink-2">{rarityFromShare(a.share)}</span>
          </li>
        ))}
      </ol>
      {ranked.length > 10 && (
        <Button size="sm" variant="ghost" className="mt-3" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${ranked.length}`}
        </Button>
      )}
      <details className="mt-4 text-xs text-ink-2">
        <summary className="cursor-pointer font-medium">How rarity was determined</summary>
        <p className="mt-2">{round.method}</p>
      </details>
    </section>
  )
}
