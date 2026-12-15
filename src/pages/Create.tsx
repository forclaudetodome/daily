import { useState } from 'react'
import { Button, Segmented } from '../components/ui'
import { toast } from '../components/toast'
import { RarityCreator } from '../games/rarity/Editor'
import { isValidWord } from '../games/fives/logic'
import { navigate } from '../lib/router'
import { useStored } from '../lib/storage'

export default function Create({ search }: { search: string }) {
  const initial = new URLSearchParams(search).get('tab') === 'words' ? 'words' : 'rarity'
  const [tab, setTab] = useState<'rarity' | 'words'>(initial)
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Create</h1>
      <p className="mt-1 text-sm text-ink-2">Make your own Rarity rounds and Fives word lists. Everything is saved on this device.</p>
      <Segmented
        className="mt-5"
        options={[
          { value: 'rarity' as const, label: 'Rarity rounds' },
          { value: 'words' as const, label: 'Fives word list' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <div className="mt-6">{tab === 'rarity' ? <RarityCreator /> : <WordList />}</div>
    </div>
  )
}

function WordList() {
  const [words, setWords] = useStored<string[]>('fives:customWords', [])
  const [text, setText] = useState(words.join('\n'))
  const parsed = text
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean)
  const bad = parsed.filter((w) => !/^[a-z]{5}$/.test(w))
  const good = [...new Set(parsed.filter((w) => /^[a-z]{5}$/.test(w)))]
  const unknown = good.filter((w) => !isValidWord(w))
  return (
    <section className="card p-5">
      <h2 className="font-semibold">Custom answer list</h2>
      <p className="mt-1 text-sm text-ink-2">
        Five-letter words, separated by spaces or new lines. Use them in Fives practice via "My word list". Words not in the dictionary are still accepted as guesses.
      </p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="mt-3 w-full rounded-xl border border-line bg-surface p-3 font-mono text-sm uppercase" />
      <div className="mt-2 text-xs text-ink-2">
        {good.length} valid word{good.length === 1 ? '' : 's'}
        {bad.length > 0 && <span className="text-bad"> · ignored: {bad.slice(0, 8).join(', ')}</span>}
        {unknown.length > 0 && <span> · not in dictionary (allowed): {unknown.slice(0, 8).join(', ')}</span>}
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          variant="primary"
          onClick={() => {
            setWords(good)
            toast(`Saved ${good.length} words`)
          }}
        >
          Save list
        </Button>
        <Button onClick={() => navigate('/play/fives?mode=practice')} disabled={!words.length}>
          Play with my list
        </Button>
      </div>
    </section>
  )
}
