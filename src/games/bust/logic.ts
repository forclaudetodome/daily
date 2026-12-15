import { rngFor, shuffle } from '../../lib/rng'

export interface Card {
  v: number
  s: 0 | 1 | 2 | 3
}
export const SUITS = ['♠', '♥', '♦', '♣']
export const ROUNDS = 5
export const BONUS_SIZE = 6

export function makeDeck(seed: string): Card[] {
  const cards: Card[] = []
  for (let s = 0; s < 4; s++) for (let v = 1; v <= 10; v++) cards.push({ v, s: s as Card['s'] })
  return shuffle(rngFor('bust', seed), cards)
}

export interface Round {
  cards: Card[]
  busted: boolean
  banked: boolean
}

/** Replays draw/bank actions over the deck. Actions: 'd' draw, 'b' bank. */
export function replay(deck: Card[], actions: string): { rounds: Round[]; pos: number } {
  const rounds: Round[] = [{ cards: [], busted: false, banked: false }]
  let pos = 0
  for (const a of actions) {
    const r = rounds[rounds.length - 1]
    if (r.busted || r.banked) break
    if (a === 'd') {
      if (pos >= deck.length) {
        r.banked = true
      } else {
        const c = deck[pos++]
        if (r.cards.some((x) => x.v === c.v)) r.busted = true
        r.cards.push(c)
        if (pos >= deck.length && !r.busted) r.banked = true
      }
    } else if (a === 'b' && r.cards.length) r.banked = true
    const cur = rounds[rounds.length - 1]
    if ((cur.busted || cur.banked) && rounds.length < ROUNDS && pos < deck.length) rounds.push({ cards: [], busted: false, banked: false })
  }
  return { rounds, pos }
}

export function roundScore(r: Round): number {
  if (r.busted || !r.banked) return 0
  const sum = r.cards.reduce((s, c) => s + c.v, 0)
  return r.cards.length >= BONUS_SIZE ? sum * 2 : sum
}

export function bustChance(deck: Card[], pos: number, hand: Card[]): number {
  const left = deck.slice(pos)
  if (!left.length) return 0
  const held = new Set(hand.map((c) => c.v))
  return left.filter((c) => held.has(c.v)).length / left.length
}

export function isOver(rounds: Round[], pos: number, deckLen: number): boolean {
  const last = rounds[rounds.length - 1]
  return (rounds.length === ROUNDS && (last.busted || last.banked)) || (pos >= deckLen && (last.busted || last.banked || last.cards.length === 0))
}

/** The par benchmark: draw while the visible bust chance is at most 35%, on the same deck. */
export function parStrategyScore(deck: Card[], threshold = 0.35): number {
  let actions = ''
  for (let guard = 0; guard < 200; guard++) {
    const { rounds, pos } = replay(deck, actions)
    if (isOver(rounds, pos, deck.length)) break
    const r = rounds[rounds.length - 1]
    actions += r.cards.length && bustChance(deck, pos, r.cards) > threshold ? 'b' : 'd'
  }
  return replay(deck, actions).rounds.reduce((s, r) => s + roundScore(r), 0)
}

export function bustParDiff(score: number, par: number): number {
  return Math.max(-3, Math.min(4, Math.round((par - score) / 10)))
}
