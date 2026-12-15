import { formatDiff, parLabel, TONE_CLASS } from '../lib/par'
import type { GameResult } from '../lib/results'
import { linkProps } from '../lib/router'
import type { GameMeta } from '../games/types'

export function GameGlyph({ game, size = 40 }: { game: GameMeta; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white"
      style={{ background: game.hue, width: size, height: size, fontSize: size * 0.45 }}
    >
      {game.glyph}
    </span>
  )
}

export function GameCard({ game, result, favourite }: { game: GameMeta; result?: GameResult; favourite?: boolean }) {
  const label = result ? parLabel(result.parDiff) : null
  return (
    <a
      {...linkProps(`/play/${game.id}`)}
      className={`card group flex flex-col gap-3 p-4 transition-[transform,border-color] hover:-translate-y-0.5 hover:border-ink-3 ${result ? 'opacity-90' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <GameGlyph game={game} />
        {result ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-correct text-xs font-bold text-white" aria-label="Completed today">
            ✓
          </span>
        ) : (
          <span className="text-[11px] text-ink-3 tabular">{game.minutes} min</span>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <h3 className="font-semibold">{game.name}</h3>
          {favourite && <span className="text-xs text-present" aria-label="Favourite">★</span>}
          {game.origin.kind === 'original' && <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-ink-2">Original</span>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-ink-2">{game.tagline}</p>
      </div>
      <div className="mt-auto text-xs">
        {result && label ? (
          <span className={`font-semibold ${TONE_CLASS[label.tone]}`}>
            {label.name} <span className="tabular">({formatDiff(result.parDiff)})</span>
          </span>
        ) : (
          <span className="font-medium text-accent group-hover:underline">Play today →</span>
        )}
      </div>
    </a>
  )
}
