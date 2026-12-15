import { rngFor, type Rng } from '../../lib/rng'
import { isPair, NEXT } from './data'

export const CHAIN_LEN = 6 // start + 4 hidden + end
export const CHAIN_PAR = 2

function walk(rng: Rng, len: number): string[] | null {
  const starts = [...NEXT.keys()]
  let path = [starts[Math.floor(rng() * starts.length)]]
  for (let tries = 0; tries < 200 && path.length < len; tries++) {
    const opts = (NEXT.get(path[path.length - 1]) ?? []).filter((w) => !path.includes(w) && (path.length === len - 1 || (NEXT.get(w)?.length ?? 0) > 0))
    if (!opts.length) {
      path = [starts[Math.floor(rng() * starts.length)]]
      continue
    }
    path.push(opts[Math.floor(rng() * opts.length)])
  }
  return path.length === len ? path : null
}

export function makeChain(seed: string, len = CHAIN_LEN): string[] {
  for (let i = 0; i < 100; i++) {
    const p = walk(rngFor('chain', seed, i), len)
    if (p) return p
  }
  throw new Error('no chain')
}

/** A guess is right if it's the intended word, or any word that links prev → guess → next. */
export function acceptable(chain: string[], idx: number, guess: string): boolean {
  const g = guess.trim().toLowerCase().replace(/\s+/g, '')
  if (g === chain[idx]) return true
  return isPair(chain[idx - 1], g) && isPair(g, chain[idx + 1])
}
