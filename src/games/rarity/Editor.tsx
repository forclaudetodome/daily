import { useMemo, useState } from 'react'
import { Button, Segmented } from '../../components/ui'
import { toast } from '../../components/toast'
import { addDays, todayKey } from '../../lib/date'
import { navigate } from '../../lib/router'
import { copyText, download } from '../../lib/share'
import { useStored } from '../../lib/storage'
import {
  claudePrompt,
  deleteCustomRound,
  ESTIMATOR_METHOD,
  estimateShares,
  normalise,
  parseRoundJson,
  rarityFromShare,
  saveCustomRound,
  searchBank,
  shareFromRarity,
  sortedByCommon,
  suggestDifficulty,
  trimRound,
  typicalRarity,
  type RarityAnswer,
  type RarityRound,
} from './logic'

type Draft = RarityRound & { familiarity?: number[] }

function familiarityFromShare(share: number): number {
  return share >= 8 ? 5 : share >= 2 ? 4 : share >= 0.5 ? 3 : share >= 0.12 ? 2 : 1
}

export function RarityCreator() {
  const [method, setMethod] = useState<'question' | 'topic'>('question')
  const [text, setText] = useState('')
  const [count, setCount] = useState(40)
  const [difficulty, setDifficulty] = useState<RarityRound['difficulty']>('medium')
  const [generated, setGenerated] = useState<ReturnType<typeof searchBank> | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [paste, setPaste] = useState('')
  const [rounds] = useStored<RarityRound[]>('rarity:rounds', [])

  const generate = () => {
    if (!text.trim()) return toast('Enter a question or topic first')
    setGenerated(searchBank(text))
  }

  const fromBank = (r: RarityRound) => {
    const t = trimRound(r, count)
    setDraft({
      ...t,
      id: `custom-${Date.now().toString(36)}`,
      prompt: method === 'question' && text.trim() ? text.trim() : t.prompt,
      difficulty,
      source: 'ai-estimated',
      method: r.method + (t.answers.length < r.answers.length ? ` Trimmed to the ${t.answers.length} best-known answers.` : ''),
      custom: true,
    })
  }

  const blank = () =>
    setDraft({
      id: `custom-${Date.now().toString(36)}`,
      prompt: method === 'question' ? text.trim() || 'Name a …' : `Name a … (${text.trim()})`,
      topic: method === 'topic' ? text.trim() : undefined,
      difficulty,
      source: 'estimated',
      method: ESTIMATOR_METHOD,
      answers: [],
      familiarity: [],
      custom: true,
    })

  const importJson = (json: string) => {
    const res = parseRoundJson(json)
    if (!res.ok) return toast(res.error, 2600)
    setDraft({ ...res.round, id: `custom-${Date.now().toString(36)}`, custom: true })
    setPaste('')
    toast(`Imported ${res.round.answers.length} answers`)
  }

  if (draft) return <RoundEditor draft={draft} setDraft={setDraft} onClose={() => setDraft(null)} />

  return (
    <div className="space-y-8">
      <section className="card p-5">
        <h2 className="font-semibold">Generate a round</h2>
        <p className="mt-1 text-sm text-ink-2">Start from a question, or a topic you're studying. Then review and edit before saving.</p>
        <div className="mt-4 flex flex-col gap-4">
          <Segmented
            options={[
              { value: 'question' as const, label: 'A · Question' },
              { value: 'topic' as const, label: 'B · Topic' },
            ]}
            value={method}
            onChange={setMethod}
          />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generate()}
            placeholder={method === 'question' ? 'e.g. Name an economist' : 'e.g. A-level Edexcel Economics, market failure'}
            className="h-11 rounded-full border border-line bg-surface px-4 text-sm"
          />
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-3 text-sm">
              <span className="text-ink-2">Answers</span>
              <input type="range" min={10} max={120} step={5} value={count} onChange={(e) => setCount(Number(e.target.value))} />
              <b className="w-8 tabular">{count}</b>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-ink-2">Difficulty</span>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as RarityRound['difficulty'])} className="h-9 rounded-full border border-line bg-surface px-3">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
            <Button variant="primary" onClick={generate}>
              Generate
            </Button>
          </div>
        </div>

        {generated && (
          <div className="mt-6 space-y-5 border-t border-line pt-5 anim-fade-up">
            <div>
              <h3 className="text-sm font-semibold">From the built-in knowledge bank</h3>
              {generated.length ? (
                <ul className="mt-2 space-y-2">
                  {generated.slice(0, 4).map(({ round }) => (
                    <li key={round.id} className="flex items-center gap-3 rounded-lg bg-surface-2 p-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{round.prompt}</div>
                        <div className="text-xs text-ink-2">
                          {round.answers.length} answers · {round.topic} · AI-estimated rarity
                        </div>
                      </div>
                      <Button size="sm" onClick={() => fromBank(round)}>
                        Use this
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-ink-2">Nothing in the bank matches yet. Use one of the free options below.</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold">Generate with Claude (free, no API key)</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink-2">
                <li>Copy the prompt and paste it into a chat with Claude on claude.ai.</li>
                <li>Paste Claude's JSON reply below and import it. You can then edit everything.</li>
              </ol>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={async () => {
                    await copyText(claudePrompt(text, method, count, difficulty))
                    toast('Prompt copied')
                  }}
                >
                  Copy prompt
                </Button>
                <a href="https://claude.ai/new" target="_blank" rel="noreferrer" className="inline-flex h-8 items-center rounded-full px-3 text-sm text-accent hover:bg-surface-2">
                  Open claude.ai ↗
                </a>
              </div>
              <textarea
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
                placeholder='Paste the JSON here: {"prompt": "Name a …", "answers": [...]}'
                rows={4}
                className="mt-3 w-full rounded-xl border border-line bg-surface p-3 font-mono text-xs"
              />
              <Button size="sm" className="mt-2" disabled={!paste.trim()} onClick={() => importJson(paste)}>
                Import JSON
              </Button>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Build it yourself</h3>
              <p className="mt-1 text-sm text-ink-2">Type the answers and rate how familiar each one is. The built-in model turns ratings into rarity scores.</p>
              <Button size="sm" className="mt-2" onClick={blank}>
                Start from scratch
              </Button>
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="font-semibold">Your rounds</h2>
          <label className="cursor-pointer text-sm text-accent">
            Import file
            <input type="file" accept="application/json" className="hidden" onChange={async (e) => e.target.files?.[0] && importJson(await e.target.files[0].text())} />
          </label>
        </div>
        {rounds.length ? (
          <ul className="mt-3 divide-y divide-line rounded-[var(--radius)] border border-line bg-surface">
            {rounds.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{r.prompt}</div>
                  <div className="text-xs text-ink-2">
                    {r.answers.length} answers · {r.difficulty}
                    {r.dailyDate && ` · daily on ${r.dailyDate}`}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant="primary" onClick={() => navigate(`/play/rarity?mode=practice&round=${r.id}`)}>
                    Play
                  </Button>
                  <Button size="sm" onClick={() => setDraft({ ...r, familiarity: r.answers.map((a) => familiarityFromShare(a.share)) })}>
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => download(`${r.id}.json`, JSON.stringify(r, null, 1), 'application/json')}>
                    Export
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (confirm(`Delete "${r.prompt}"?`)) deleteCustomRound(r.id)
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-3">No custom rounds yet.</p>
        )}
      </section>
    </div>
  )
}

function RoundEditor({ draft, setDraft, onClose }: { draft: Draft; setDraft: (d: Draft) => void; onClose: () => void }) {
  const [bulk, setBulk] = useState('')
  const fam = draft.familiarity ?? draft.answers.map((a) => familiarityFromShare(a.share))
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch })
  const setAnswer = (i: number, patch: Partial<RarityAnswer>) => set({ answers: draft.answers.map((a, j) => (j === i ? { ...a, ...patch } : a)), source: draft.source === 'ai-estimated' ? 'ai-estimated' : draft.source })
  const remove = (i: number) => set({ answers: draft.answers.filter((_, j) => j !== i), familiarity: fam.filter((_, j) => j !== i) })
  const reestimate = (f: number[]) => {
    const shares = estimateShares(f)
    set({ familiarity: f, answers: draft.answers.map((a, i) => ({ ...a, share: shares[i] })), source: 'estimated', method: ESTIMATOR_METHOD })
  }
  const addBulk = () => {
    const names = bulk
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    const existing = new Set(draft.answers.map((a) => normalise(a.name)))
    const fresh = names.filter((n) => !existing.has(normalise(n)))
    if (!fresh.length) return
    const answers = [...draft.answers, ...fresh.map((name) => ({ name, share: 1 }))]
    const f = [...fam, ...fresh.map(() => 3)]
    const shares = estimateShares(f)
    // Only re-estimate everything if the round is using the model; otherwise give new answers model-based shares.
    setDraft({
      ...draft,
      familiarity: f,
      answers: draft.source === 'estimated' ? answers.map((a, i) => ({ ...a, share: shares[i] })) : answers.map((a, i) => (i >= draft.answers.length ? { ...a, share: shares[i] } : a)),
    })
    setBulk('')
  }
  const suggested = useMemo(() => (draft.answers.length ? suggestDifficulty(draft) : 'medium'), [draft])
  const order = draft.answers.map((_, i) => i).sort((a, b) => draft.answers[b].share - draft.answers[a].share)

  const save = (play: boolean) => {
    if (!draft.prompt.trim()) return toast('Add a question')
    if (draft.answers.length < 3) return toast('Add at least 3 answers')
    const { familiarity: _f, ...round } = draft
    void _f
    saveCustomRound({ ...round, createdAt: round.createdAt ?? Date.now() })
    toast('Round saved')
    if (play) navigate(`/play/rarity?mode=practice&round=${round.id}`)
    else onClose()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onClose}>
          ← Back
        </Button>
        <div className="flex gap-2">
          <Button onClick={() => save(false)}>Save</Button>
          <Button variant="primary" onClick={() => save(true)}>
            Save & play
          </Button>
        </div>
      </div>
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          <span className="text-ink-2">Question</span>
          <input value={draft.prompt} onChange={(e) => set({ prompt: e.target.value })} className="h-11 rounded-xl border border-line bg-surface px-3 text-base font-medium" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-2">Topic</span>
          <input value={draft.topic ?? ''} onChange={(e) => set({ topic: e.target.value })} className="h-10 rounded-xl border border-line bg-surface px-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-2">
            Difficulty <span className="text-ink-3">(suggested: {suggested})</span>
          </span>
          <select value={draft.difficulty} onChange={(e) => set({ difficulty: e.target.value as RarityRound['difficulty'] })} className="h-10 rounded-xl border border-line bg-surface px-3">
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-2">Use as the daily round on</span>
          <input
            type="date"
            min={todayKey()}
            max={addDays(todayKey(), 365)}
            value={draft.dailyDate ?? ''}
            onChange={(e) => set({ dailyDate: e.target.value || undefined })}
            className="h-10 rounded-xl border border-line bg-surface px-3"
          />
        </label>
        <div className="text-sm text-ink-2">
          <div>
            {draft.answers.length} answers · a typical player scores ~{draft.answers.length ? Math.round(typicalRarity(draft)) : 0} per answer
          </div>
          <div className="text-xs text-ink-3">Source: {draft.source === 'ai-estimated' ? 'AI-estimated' : draft.source === 'estimated' ? 'built-in familiarity model' : draft.source}</div>
        </div>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          <span className="text-ink-2">How rarity was determined (shown to players)</span>
          <textarea value={draft.method} onChange={(e) => set({ method: e.target.value })} rows={2} className="rounded-xl border border-line bg-surface p-3 text-xs" />
        </label>
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-semibold">Answers</h3>
            <p className="text-xs text-ink-2">
              Share = estimated % of players who'd say it first. Rarity = 40 × log10(100 ÷ share). Edit either. Familiarity 1–5 feeds the built-in model.
            </p>
          </div>
          <Button size="sm" onClick={() => reestimate(fam)}>
            Re-estimate all from familiarity
          </Button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs text-ink-2">
              <tr>
                <th className="pb-2 font-medium">#</th>
                <th className="pb-2 font-medium">Answer</th>
                <th className="pb-2 font-medium">Also accept</th>
                <th className="pb-2 font-medium">Familiarity</th>
                <th className="pb-2 font-medium">Share %</th>
                <th className="pb-2 font-medium">Rarity</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {order.map((i, rank) => {
                const a = draft.answers[i]
                return (
                  <tr key={i} className="border-t border-line">
                    <td className="py-1.5 pr-2 text-xs text-ink-3 tabular">{rank + 1}</td>
                    <td className="py-1.5 pr-2">
                      <input value={a.name} onChange={(e) => setAnswer(i, { name: e.target.value })} className="h-8 w-full min-w-[140px] rounded-lg border border-line bg-surface px-2" />
                    </td>
                    <td className="py-1.5 pr-2">
                      <input
                        value={(a.aliases ?? []).join(', ')}
                        onChange={(e) =>
                          setAnswer(i, {
                            aliases: e.target.value
                              .split(',')
                              .map((s) => s.trimStart())
                              .filter((s, k, arr) => s || k === arr.length - 1),
                          })
                        }
                        placeholder="comma-separated"
                        className="h-8 w-full min-w-[120px] rounded-lg border border-line bg-surface px-2 text-xs"
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((f) => (
                          <button
                            key={f}
                            aria-label={`Familiarity ${f}`}
                            onClick={() => {
                              const nf = fam.slice()
                              nf[i] = f
                              reestimate(nf)
                            }}
                            className={`h-6 w-6 rounded text-[11px] ${fam[i] === f ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-ink-2'}`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-1.5 pr-2">
                      <input
                        type="number"
                        step="0.01"
                        min={0.001}
                        value={a.share}
                        onChange={(e) => setAnswer(i, { share: Math.max(0.001, Number(e.target.value) || 0.001) })}
                        className="h-8 w-20 rounded-lg border border-line bg-surface px-2 tabular"
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={rarityFromShare(a.share)}
                        onChange={(e) => setAnswer(i, { share: shareFromRarity(Number(e.target.value)) })}
                        className="h-8 w-16 rounded-lg border border-line bg-surface px-2 tabular"
                      />
                    </td>
                    <td className="py-1.5">
                      <button aria-label={`Remove ${a.name}`} onClick={() => remove(i)} className="h-8 w-8 rounded-full text-ink-3 hover:bg-surface-2 hover:text-bad">
                        ✕
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            placeholder="Add answers: one per line or comma-separated"
            rows={2}
            className="flex-1 rounded-xl border border-line bg-surface p-3 text-sm"
          />
          <Button onClick={addBulk} disabled={!bulk.trim()}>
            Add answers
          </Button>
        </div>
      </section>
      {draft.answers.length > 0 && (
        <p className="text-xs text-ink-3">
          Most common: {sortedByCommon(draft).slice(0, 3).map((a) => a.name).join(', ')}. Rarest: {sortedByCommon(draft).slice(-3).map((a) => a.name).join(', ')}.
        </p>
      )}
    </div>
  )
}
