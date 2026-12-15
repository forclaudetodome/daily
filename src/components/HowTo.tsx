import { SITE_NAME } from '../config'
import type { GameMeta } from '../games/types'

export function HowTo({ game }: { game: GameMeta }) {
  return (
    <div className="space-y-5 text-sm leading-relaxed">
      <p className="text-ink-2">{game.tagline}</p>
      <div>
        <h3 className="mb-2 font-semibold">Rules</h3>
        <ul className="space-y-1.5">
          {game.howTo.map((h, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-ink-3 tabular">{i + 1}.</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Scoring</h3>
        <ul className="list-disc space-y-1.5 pl-5">
          {game.scoring.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-ink-3">
        {game.origin.kind === 'original' ? (
          <>An original {SITE_NAME} game.</>
        ) : (
          <>
            Inspired by{' '}
            {game.origin.url ? (
              <a className="underline" href={game.origin.url} target="_blank" rel="noreferrer">
                {game.origin.by}
              </a>
            ) : (
              game.origin.by
            )}
            . An independent implementation with original design and content.
          </>
        )}
      </p>
    </div>
  )
}
