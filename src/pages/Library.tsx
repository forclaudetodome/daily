import { useState } from 'react'
import { GameGlyph } from '../components/GameCard'
import { HowTo } from '../components/HowTo'
import { Button, Modal } from '../components/ui'
import { GAMES } from '../games/registry'
import type { Category, GameMeta } from '../games/types'
import { todayKey } from '../lib/date'
import { dailyResult, useResults } from '../lib/results'
import { navigate } from '../lib/router'
import { useSettings } from '../lib/settings'

const CATS: (Category | 'All' | 'Favourites' | 'Hidden')[] = ['All', 'Favourites', 'Original', 'Words', 'Mathematics', 'Logic', 'Knowledge', 'Geography', 'Strategy', 'Perception', 'Hidden']

export default function Library() {
  const [settings, update] = useSettings()
  const results = useResults()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<(typeof CATS)[number]>('All')
  const [info, setInfo] = useState<GameMeta | null>(null)
  const today = todayKey()

  const list = GAMES.filter((g) => {
    const hidden = settings.hidden.includes(g.id)
    if (cat === 'Hidden') return hidden
    if (hidden) return false
    if (cat === 'Favourites' && !settings.favourites.includes(g.id)) return false
    if (cat !== 'All' && cat !== 'Favourites' && !g.categories.includes(cat)) return false
    const s = q.trim().toLowerCase()
    return !s || `${g.name} ${g.tagline} ${g.categories.join(' ')}`.toLowerCase().includes(s)
  })

  const toggle = (key: 'favourites' | 'hidden', id: string) => {
    const arr = settings[key]
    update({ [key]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id] })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold">All games</h1>
      <p className="mt-1 text-sm text-ink-2">{GAMES.length} games. Star your favourites, hide the ones you don't enjoy.</p>
      <div className="mt-6 flex flex-col gap-3">
        <input
          type="search"
          placeholder="Search games"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-11 w-full rounded-full border border-line bg-surface px-4 text-sm sm:max-w-sm"
        />
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`h-8 shrink-0 rounded-full px-3 text-sm font-medium ${cat === c ? 'bg-ink text-bg' : 'bg-surface-2 text-ink-2 hover:text-ink'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[var(--radius)] border border-line bg-surface">
        {list.map((g) => {
          const fav = settings.favourites.includes(g.id)
          const hidden = settings.hidden.includes(g.id)
          const done = dailyResult(results, g.id, today)
          return (
            <li key={g.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <GameGlyph game={g} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold">{g.name}</span>
                    {g.categories.map((c) => (
                      <span key={c} className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] text-ink-2">
                        {c}
                      </span>
                    ))}
                    {done && <span className="text-xs text-correct">✓ today</span>}
                  </div>
                  <p className="text-xs text-ink-2">{g.tagline}</p>
                  {g.origin.kind === 'inspired' && <p className="text-[11px] text-ink-3">Inspired by {g.origin.by}</p>}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Button size="sm" variant="ghost" aria-pressed={fav} aria-label={fav ? 'Remove favourite' : 'Add favourite'} onClick={() => toggle('favourites', g.id)}>
                  <span className={fav ? 'text-present' : ''}>{fav ? '★' : '☆'}</span>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggle('hidden', g.id)}>
                  {hidden ? 'Unhide' : 'Hide'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setInfo(g)}>
                  Rules
                </Button>
                {g.practice && (
                  <Button size="sm" onClick={() => navigate(`/play/${g.id}?mode=practice`)}>
                    Practice
                  </Button>
                )}
                <Button size="sm" variant="primary" onClick={() => navigate(`/play/${g.id}`)}>
                  Daily
                </Button>
              </div>
            </li>
          )
        })}
        {!list.length && <li className="p-8 text-center text-sm text-ink-3">No games match.</li>}
      </ul>
      <Modal open={!!info} onClose={() => setInfo(null)} title={info ? `How to play ${info.name}` : ''}>
        {info && <HowTo game={info} />}
      </Modal>
    </div>
  )
}
