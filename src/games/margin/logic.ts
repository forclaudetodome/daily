import { randInt, rngFor } from '../../lib/rng'

const PRODUCTS: [string, number, number][] = [
  // name, min cost, max cost (£)
  ['Artisan sourdough loaves', 1.2, 2.5],
  ['Phone cases', 2, 6],
  ['Scented candles', 3, 8],
  ['Flat whites', 0.6, 1.4],
  ['Vinyl records', 8, 15],
  ['Houseplants', 3, 9],
  ['Board game cafe passes', 2, 5],
  ['Handmade mugs', 4, 10],
  ['Concert tickets', 12, 30],
  ['Bike repairs', 6, 14],
  ['Ice creams', 0.5, 1.2],
  ['Revision guides', 3, 7],
  ['Gym day passes', 2, 6],
  ['Umbrellas', 3, 7],
  ['Smoothies', 1, 2.5],
  ['Hoodies', 8, 18],
]

export type Shock =
  | { kind: 'demand'; week: number; factor: number; headline: string }
  | { kind: 'cost'; week: number; newCost: number; headline: string }

export interface Market {
  product: string
  cost: number
  /** Demand Q = a − bP */
  a: number
  b: number
  shock: Shock
  weeks: number
  maxPrice: number
}

const round2 = (x: number) => Math.round(x * 100) / 100

export function makeMarket(seed: string): Market {
  const r = rngFor('margin', seed)
  const [product, lo, hi] = PRODUCTS[Math.floor(r() * PRODUCTS.length)]
  const cost = round2(lo + r() * (hi - lo))
  const choke = round2(cost * (2.2 + r() * 2.6))
  const a = randInt(r, 200, 1200)
  const b = a / choke
  const week = randInt(r, 3, 4) // shock hits at the start of week 4 or 5 (index 3/4)
  let shock: Shock
  if (r() < 0.6) {
    const up = r() < 0.5
    const factor = up ? 1.15 + r() * 0.25 : 0.65 + r() * 0.2
    shock = {
      kind: 'demand',
      week,
      factor,
      headline: up ? 'A local influencer features your stall. Demand jumps at every price.' : 'A rival opens across the street. Demand falls at every price.',
    }
  } else {
    const newCost = round2(cost * (r() < 0.5 ? 1.2 + r() * 0.3 : 0.7 + r() * 0.15))
    shock = { kind: 'cost', week, newCost, headline: `Your supplier changes terms: unit cost is now £${newCost.toFixed(2)}.` }
  }
  return { product, cost, a, b, shock, weeks: 6, maxPrice: Math.ceil(choke * 1.5) }
}

export function weekParams(m: Market, week: number): { a: number; b: number; cost: number } {
  const after = week >= m.shock.week
  return {
    a: after && m.shock.kind === 'demand' ? m.a * m.shock.factor : m.a,
    b: m.b,
    cost: after && m.shock.kind === 'cost' ? m.shock.newCost : m.cost,
  }
}

export function sales(m: Market, week: number, price: number): { qty: number; profit: number; cost: number } {
  const { a, b, cost } = weekParams(m, week)
  const qty = Math.max(0, Math.round(a - b * price))
  return { qty, profit: round2((price - cost) * qty), cost }
}

/** Profit-maximising price for linear demand: halfway between cost and the choke price a/b. */
export function optimalPrice(m: Market, week: number): number {
  const { a, b, cost } = weekParams(m, week)
  return (a / b + cost) / 2
}

export function optimalProfit(m: Market, week: number): number {
  return sales(m, week, round2(optimalPrice(m, week))).profit
}

export function efficiency(m: Market, prices: number[]): number {
  const best = prices.reduce((s, _, w) => s + optimalProfit(m, w), 0)
  const mine = prices.reduce((s, p, w) => s + sales(m, w, p).profit, 0)
  return best > 0 ? Math.max(0, (mine / best) * 100) : 0
}
