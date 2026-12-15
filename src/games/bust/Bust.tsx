import { useEffect, useMemo } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { BONUS_SIZE, bustChance, bustParDiff, isOver, makeDeck, parStrategyScore, replay, ROUNDS, roundScore, SUITS, type Card } from './logic'

function CardView({ c, bad }: { c: Card; bad?: boolean }) {
  const red = c.s === 1 || c.s === 2
  return (
    <span
      className={`anim-fade-up flex h-16 w-11 flex-col items-center justify-center rounded-lg border bg-surface text-lg font-bold shadow-sm sm:h-20 sm:w-14 ${bad ? 'border-bad ring-2 ring-bad' : 'border-line'} ${red ? 'text-bad' : 'text-ink'}`}
    >
      {c.v}
      <span className="text-sm">{SUITS[c.s]}</span>
    </span>
  )
}

export default function Bust({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const deck = useMemo(() => makeDeck(seed), [seed])
  const par = useMemo(() => parStrategyScore(deck), [deck])
  const [actions, setActions] = useGameState<string>(stateKey, '')
  const { rounds, pos } = replay(deck, actions)
  const over = isOver(rounds, pos, deck.length)
  const cur = rounds[rounds.length - 1]
  const prev = rounds.length > 1 ? rounds[rounds.length - 2] : null
  const total = rounds.reduce((s, r) => s + roundScore(r), 0)
  const chance = bustChance(deck, pos, cur.cards)
  const handSum = cur.cards.reduce((s, c) => s + c.v, 0)
  const remainingCounts = Array.from({ length: 10 }, (_, i) => deck.slice(pos).filter((c) => c.v === i + 1).length)

  useEffect(() => {
    if (!over) return
    const parDiff = bustParDiff(total, par)
    const line = rounds.map((r) => (r.busted ? '💥' : roundScore(r) >= 30 ? '🟩' : roundScore(r) >= 15 ? '🟨' : '⬜')).join('')
    onFinish({
      won: total >= par,
      parDiff,
      points: Math.max(0, Math.min(100, Math.round((total / Math.max(1, par)) * 70))),
      summary: `${total} points (par ${par})`,
      raw: total,
      share: `${SITE_NAME} Bust ${mode === 'practice' ? '(practice)' : `#${day}`}\n${total} pts · par ${par} · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${line}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over])

  const roundDone = cur.busted || cur.banked

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between text-sm tabular">
        <span className="text-ink-2">
          Round <b className="text-ink">{rounds.length}</b>/{ROUNDS}
        </span>
        <span>
          <span className="text-ink-2">Total </span>
          <b className="text-lg">{total}</b>
          <span className="text-ink-3"> · par {par}</span>
        </span>
        <span className="text-ink-2">{deck.length - pos} cards left</span>
      </div>

      <div className="card flex min-h-[170px] flex-col items-center justify-center gap-4 p-5">
        <div className="flex min-h-20 flex-wrap justify-center gap-2">
          {cur.cards.length ? (
            cur.cards.map((c, i) => <CardView key={i} c={c} bad={cur.busted && i === cur.cards.length - 1} />)
          ) : prev ? (
            <span className="self-center text-center text-sm text-ink-2">
              Round {rounds.length - 1}: {prev.busted ? <b className="text-bad">bust on a repeated {prev.cards[prev.cards.length - 1].v}</b> : <b className="text-correct">banked {roundScore(prev)}</b>}
              <br />
              <span className="text-ink-3">Draw to start round {rounds.length}.</span>
            </span>
          ) : (
            <span className="self-center text-sm text-ink-3">Draw your first card</span>
          )}
        </div>
        <div className="text-center text-sm">
          {cur.busted ? (
            <span className="font-semibold text-bad">Bust! Round scores 0.</span>
          ) : cur.banked ? (
            <span className="font-semibold text-correct">Banked {roundScore(cur)}.</span>
          ) : (
            <span className={cur.cards.length ? '' : 'hidden'}>
              Hand <b className="tabular">{handSum}</b>
              {cur.cards.length >= BONUS_SIZE - 1 && <span className="text-present"> · {cur.cards.length >= BONUS_SIZE ? 'double points if banked!' : `one more card for double points`}</span>}
              {cur.cards.length > 0 && (
                <>
                  {' '}
                  · bust chance <b className={chance > 0.35 ? 'text-bad' : ''}>{Math.round(chance * 100)}%</b>
                </>
              )}
            </span>
          )}
        </div>
      </div>

      {!over && (
        <div className="flex justify-center gap-3">
          {roundDone ? null : (
            <>
              <Button size="lg" variant="primary" onClick={() => setActions((a) => a + 'd')}>
                Draw
              </Button>
              <Button size="lg" onClick={() => setActions((a) => a + 'b')} disabled={!cur.cards.length}>
                Bank {cur.cards.length ? (cur.cards.length >= BONUS_SIZE ? handSum * 2 : handSum) : ''}
              </Button>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" aria-label="Cards left in the deck by value">
        {remainingCounts.map((n, i) => (
          <div key={i} className={`rounded-lg p-1.5 text-center ${cur.cards.some((c) => c.v === i + 1) && !roundDone ? 'bg-bad/15' : 'bg-surface-2'}`}>
            <div className="text-sm font-semibold tabular">{i + 1}</div>
            <div className="text-[10px] text-ink-3">{'•'.repeat(n) || '–'}</div>
          </div>
        ))}
      </div>

      <ol className="grid grid-cols-5 gap-2 text-center text-xs">
        {Array.from({ length: ROUNDS }).map((_, i) => {
          const r = rounds[i]
          return (
            <li key={i} className="rounded-lg border border-line p-2">
              <div className="text-ink-3">R{i + 1}</div>
              <div className="font-semibold tabular">{!r ? '–' : r.busted ? '💥 0' : r.banked ? roundScore(r) : '…'}</div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
