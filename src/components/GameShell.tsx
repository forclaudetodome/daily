import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { dayNumber, formatLong, isValidKey, todayKey } from '../lib/date'
import { formatDiff, parLabel, pointsFromDiff, TONE_CLASS } from '../lib/par'
import { dailyResult, recordResult, useResults, type GameResult, type Mode } from '../lib/results'
import { freshSeed } from '../lib/rng'
import { navigate } from '../lib/router'
import { useSettings } from '../lib/settings'
import { load, remove, save } from '../lib/storage'
import { copyText } from '../lib/share'
import type { Finish, GameMeta } from '../games/types'
import { GAMES, nextDailyGame } from '../games/registry'
import { HowTo } from './HowTo'
import { Button, Modal, Segmented } from './ui'
import { toast } from './toast'

export function GameShell({ game, search }: { game: GameMeta; search: string }) {
  const params = new URLSearchParams(search)
  const today = todayKey()
  const dateParam = params.get('date')
  const variant = params.get('round') ?? undefined
  const requested: Mode = params.get('mode') === 'practice' && game.practice ? 'practice' : isValidKey(dateParam) && dateParam < today ? 'archive' : 'daily'
  const results = useResults()
  const [settings] = useSettings()
  const [howOpen, setHowOpen] = useState(() => !load<boolean>(`seenHowTo:${game.id}`, false))
  const [practiceSeed, setPracticeSeed] = useState(() => load<string>(`practiceSeed:${game.id}`, '') || freshSeed())

  useEffect(() => {
    if (!load(`practiceSeed:${game.id}`, '')) save(`practiceSeed:${game.id}`, practiceSeed)
  }, [game.id, practiceSeed])

  const dateKey = requested === 'archive' ? dateParam! : today
  // An archive date already played as a daily shows the daily state.
  const mode: Mode = requested === 'archive' && dailyResult(results, game.id, dateKey) ? 'daily' : requested
  const seed = mode === 'practice' ? practiceSeed : dateKey
  const v = variant ? `:${variant}` : ''
  const stateKey = `state:${game.id}:${mode}:${seed}${v}`
  const uid = `${game.id}:${mode}:${seed}${v}`
  const finished = results.find((r) => r.id === uid) ?? (mode === 'daily' ? dailyResult(results, game.id, dateKey) : undefined)

  const onFinish = useCallback(
    (f: Finish) => {
      recordResult(
        {
          gameId: game.id,
          dateKey,
          mode,
          won: f.won,
          parDiff: f.parDiff,
          points: f.points ?? pointsFromDiff(f.parDiff),
          summary: f.summary,
          raw: f.raw,
          lowerIsBetter: f.lowerIsBetter,
          share: f.share,
          variant,
        },
        uid,
      )
    },
    [game.id, dateKey, mode, uid, variant],
  )

  const newPractice = () => {
    remove(stateKey)
    const s = freshSeed()
    save(`practiceSeed:${game.id}`, s)
    setPracticeSeed(s)
  }

  const Comp = game.component
  const setMode = (m: Mode) => navigate(`/play/${game.id}${m === 'practice' ? '?mode=practice' : ''}${variant && m === 'practice' ? `&round=${variant}` : ''}`)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white" style={{ background: game.hue }} aria-hidden>
            {game.glyph}
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold leading-tight">{game.name}</h1>
            <p className="truncate text-sm text-ink-2">
              {mode === 'practice' ? 'Practice' : mode === 'archive' ? `Archive · #${dayNumber(dateKey)} · ${formatLong(dateKey)}` : `Daily #${dayNumber(dateKey)}`}
              {mode === 'daily' && dateKey !== today && ` · ${formatLong(dateKey)}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {game.practice && (
            <Segmented
              options={[
                { value: 'daily' as const, label: 'Daily' },
                { value: 'practice' as const, label: 'Practice' },
              ]}
              value={mode === 'practice' ? 'practice' : 'daily'}
              onChange={setMode}
            />
          )}
          <Button variant="ghost" size="sm" onClick={() => setHowOpen(true)} aria-label="How to play">
            ?
          </Button>
        </div>
      </header>

      {mode === 'practice' && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-dashed border-line px-4 py-2 text-sm text-ink-2">
          <span>Practice games don't affect your daily streak.</span>
          <Button size="sm" onClick={newPractice}>
            New puzzle
          </Button>
        </div>
      )}

      <Suspense fallback={<div className="py-24 text-center text-ink-3">Loading…</div>}>
        <Comp
          key={stateKey}
          mode={mode}
          dateKey={dateKey}
          day={dayNumber(dateKey)}
          seed={seed}
          stateKey={stateKey}
          settings={settings}
          variant={variant}
          onFinish={onFinish}
        />
      </Suspense>

      {finished && <ResultPanel result={finished} game={game} onNewPractice={mode === 'practice' ? newPractice : undefined} />}

      <Modal
        open={howOpen}
        onClose={() => {
          setHowOpen(false)
          save(`seenHowTo:${game.id}`, true)
        }}
        title={`How to play ${game.name}`}
      >
        <HowTo game={game} />
      </Modal>
    </div>
  )
}

export function ResultPanel({ result, game, onNewPractice }: { result: GameResult; game: GameMeta; onNewPractice?: () => void }) {
  const results = useResults()
  const label = parLabel(result.parDiff)
  const next = useMemo(() => (result.mode === 'daily' ? nextDailyGame(results, game.id) : undefined), [results, game.id, result.mode])
  return (
    <section className="card mx-auto mt-8 max-w-md p-6 text-center anim-fade-up" aria-live="polite">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">{result.won ? 'Complete' : 'Finished'}</div>
      <div className={`mt-2 text-4xl font-bold ${TONE_CLASS[label.tone]}`}>{label.name}</div>
      <div className="mt-1 text-sm text-ink-2 tabular">
        {formatDiff(result.parDiff)} to par · {result.points} pts
      </div>
      <div className="mt-3 text-sm">{result.summary}</div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button
          variant="primary"
          onClick={async () => {
            const ok = await copyText(result.share)
            toast(ok ? 'Result copied' : 'Could not copy')
          }}
        >
          Share result
        </Button>
        {onNewPractice && <Button onClick={onNewPractice}>Play again</Button>}
        {next ? (
          <Button onClick={() => navigate(`/play/${next.id}`)}>
            Next: {next.name} →
          </Button>
        ) : (
          result.mode === 'daily' && <Button onClick={() => navigate('/')}>All done today · Home</Button>
        )}
      </div>
      <pre className="mt-5 whitespace-pre-wrap rounded-lg bg-surface-2 p-3 text-left font-mono text-xs leading-relaxed text-ink-2">{result.share}</pre>
    </section>
  )
}

export { GAMES }
