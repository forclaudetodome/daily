import type { ReactNode } from 'react'
import { SITE_NAME, STORAGE_PREFIX } from '../config'
import { Button, Segmented } from '../components/ui'
import { toast } from '../components/toast'
import { GAMES } from '../games/registry'
import { todayKey } from '../lib/date'
import { allResults, clearPractice, exportResultsCsv } from '../lib/results'
import { DEFAULT_FIVES_PAR, DEFAULT_SETTINGS, useSettings, type Difficulty, type Theme } from '../lib/settings'
import { download } from '../lib/share'
import { keysWithPrefix, remove } from '../lib/storage'

function Row({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="text-sm font-medium">{title}</div>
        {desc && <div className="text-xs text-ink-2">{desc}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Num({ value, onChange, min = 0, max = 99, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <input
      type="number"
      aria-label={label}
      value={value}
      min={min}
      max={max}
      onChange={(e) => {
        const n = Number(e.target.value)
        if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, Math.round(n))))
      }}
      className="h-9 w-16 rounded-lg border border-line bg-surface px-2 text-center text-sm tabular"
    />
  )
}

export default function SettingsPage() {
  const [s, update] = useSettings()
  const fives = s.fives
  const setFives = (patch: Partial<typeof fives>) => update({ fives: { ...fives, ...patch } })
  const lineupIds = s.dailyLineup.length ? s.dailyLineup : GAMES.map((g) => g.id)
  const bandNames = ['Eagle', 'Birdie', 'Par', 'Bogey', 'Double bogey']

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="mt-6 card divide-y divide-line px-5">
        <Row title="Appearance">
          <Segmented<Theme>
            options={[
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={s.theme}
            onChange={(theme) => update({ theme })}
          />
        </Row>
        <Row title="Difficulty" desc="Easy gives an extra guess in Fives and more time in timed games. Hard turns on Fives hard mode and harder sequences.">
          <Segmented<Difficulty>
            options={[
              { value: 'easy', label: 'Easy' },
              { value: 'normal', label: 'Normal' },
              { value: 'hard', label: 'Hard' },
            ]}
            value={s.difficulty}
            onChange={(difficulty) => update({ difficulty })}
          />
        </Row>
        <Row title="Reduce motion" desc="Turn off flips, shakes and transitions.">
          <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={s.reduceMotion} onChange={(e) => update({ reduceMotion: e.target.checked })} />
        </Row>
      </section>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">Fives</h2>
      <section className="mt-3 card divide-y divide-line px-5">
        <Row title="Daily boards" desc="How many boards your daily Fives starts with. You can still change it before your first guess.">
          <Num label="Daily boards" value={fives.dailyBoards} min={1} max={32} onChange={(dailyBoards) => setFives({ dailyBoards })} />
        </Row>
        <Row title="Practice boards">
          <Num label="Practice boards" value={fives.practiceBoards} min={1} max={32} onChange={(practiceBoards) => setFives({ practiceBoards })} />
        </Row>
        <Row title="Extra guesses" desc="Guesses allowed = boards + this number.">
          <Num label="Extra guesses" value={fives.extraGuesses} min={1} max={15} onChange={(extraGuesses) => setFives({ extraGuesses })} />
        </Row>
        <Row title="Unsolved board penalty" desc="Strokes added per board you fail to solve.">
          <Num label="Unsolved penalty" value={fives.unsolvedPenalty} min={0} max={10} onChange={(unsolvedPenalty) => setFives({ unsolvedPenalty })} />
        </Row>
        <Row title="Hard mode" desc="On single boards, revealed hints must be used in later guesses.">
          <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={fives.hardMode} onChange={(e) => setFives({ hardMode: e.target.checked })} />
        </Row>
        <div className="py-4">
          <div className="text-sm font-medium">Par by board count</div>
          <div className="text-xs text-ink-2">Counts not listed use boards + 4.</div>
          <div className="mt-3 flex flex-wrap gap-3">
            {Object.keys(DEFAULT_FIVES_PAR).map((b) => (
              <label key={b} className="flex flex-col items-center gap-1 text-xs text-ink-2">
                {b} board{b === '1' ? '' : 's'}
                <Num label={`Par for ${b} boards`} value={fives.par[b]} min={1} max={60} onChange={(n) => setFives({ par: { ...fives.par, [b]: n } })} />
              </label>
            ))}
          </div>
          <Button size="sm" variant="ghost" className="mt-3" onClick={() => setFives({ par: DEFAULT_FIVES_PAR })}>
            Reset par values
          </Button>
        </div>
      </section>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">Par thresholds</h2>
      <section className="mt-3 card px-5 py-4">
        <p className="text-xs text-ink-2">
          For games with percentage-based performance (Margin, Rarity), the minimum % needed for each result. Other games define par in their rules.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {s.parBands.map((v, i) => (
            <label key={i} className="flex flex-col items-center gap-1 text-xs text-ink-2">
              {bandNames[i]}
              <Num
                label={`${bandNames[i]} threshold`}
                value={v}
                min={0}
                max={100}
                onChange={(n) => {
                  const next = [...s.parBands] as typeof s.parBands
                  next[i] = n
                  update({ parBands: next })
                }}
              />
            </label>
          ))}
        </div>
        <Button size="sm" variant="ghost" className="mt-3" onClick={() => update({ parBands: DEFAULT_SETTINGS.parBands })}>
          Reset thresholds
        </Button>
      </section>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">Daily set</h2>
      <section className="mt-3 card px-5 py-4">
        <p className="text-xs text-ink-2">Games that count toward today's completion. Hidden games are always left out.</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {GAMES.map((g) => (
            <label key={g.id} className={`flex items-center gap-2 text-sm ${s.hidden.includes(g.id) ? 'opacity-40' : ''}`}>
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--accent)]"
                checked={lineupIds.includes(g.id)}
                onChange={(e) => {
                  const next = e.target.checked ? [...lineupIds, g.id] : lineupIds.filter((x) => x !== g.id)
                  update({ dailyLineup: next.length === GAMES.length ? [] : next })
                }}
              />
              {g.name}
            </label>
          ))}
        </div>
      </section>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">Data</h2>
      <section className="mt-3 card divide-y divide-line px-5">
        <Row title="Export statistics" desc="Download every result as CSV or JSON.">
          <div className="flex gap-2">
            <Button size="sm" onClick={() => download(`daily-stats-${todayKey()}.csv`, exportResultsCsv(allResults()), 'text/csv')}>
              CSV
            </Button>
            <Button size="sm" onClick={() => download(`daily-stats-${todayKey()}.json`, JSON.stringify(allResults(), null, 2), 'application/json')}>
              JSON
            </Button>
          </div>
        </Row>
        <Row title="Back up everything" desc="Settings, results, custom rounds and word lists in one file.">
          <Button
            size="sm"
            onClick={() => {
              const dump: Record<string, unknown> = {}
              for (const k of keysWithPrefix('')) dump[k] = JSON.parse(localStorage.getItem(STORAGE_PREFIX + k) ?? 'null')
              download(`${SITE_NAME.toLowerCase()}-backup-${todayKey()}.json`, JSON.stringify(dump, null, 2), 'application/json')
            }}
          >
            Download backup
          </Button>
        </Row>
        <Row title="Restore backup">
          <input
            type="file"
            accept="application/json"
            className="text-xs"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              try {
                const data = JSON.parse(await f.text()) as Record<string, unknown>
                for (const [k, v] of Object.entries(data)) localStorage.setItem(STORAGE_PREFIX + k, JSON.stringify(v))
                toast('Backup restored')
                setTimeout(() => location.reload(), 600)
              } catch {
                toast('That file is not a valid backup')
              }
            }}
          />
        </Row>
        <Row title="Reset practice statistics" desc="Deletes practice results. Daily results and streaks are kept.">
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              if (!confirm('Delete all practice results?')) return
              clearPractice()
              for (const k of keysWithPrefix('state:')) if (k.includes(':practice:')) remove(k)
              toast('Practice statistics cleared')
            }}
          >
            Reset practice
          </Button>
        </Row>
        <Row title="Reset everything" desc="Deletes all results, settings, custom rounds and progress on this device.">
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              if (!confirm('Delete ALL data on this device? This cannot be undone.')) return
              for (const k of keysWithPrefix('')) remove(k)
              location.href = '/'
            }}
          >
            Reset all data
          </Button>
        </Row>
      </section>
      <p className="mt-8 text-center text-xs text-ink-3">
        {SITE_NAME} keeps everything in this browser. Nothing is sent anywhere.
      </p>
    </div>
  )
}
