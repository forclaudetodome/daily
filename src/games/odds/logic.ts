import { randInt, rngFor, shuffle, type Rng } from '../../lib/rng'

export interface OddsQ {
  text: string
  /** Exact probability, 0–1. */
  p: number
  explain: string
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return r
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`

type Gen = (r: Rng) => OddsQ

const GENS: Gen[] = [
  (r) => {
    const k = randInt(r, 3, 11)
    const ways = 6 - Math.abs(7 - k)
    return { text: `Roll two fair dice. What's the chance the total is exactly ${k}?`, p: ways / 36, explain: `${ways} of the 36 equally likely pairs sum to ${k}: ${ways}/36 = ${pct(ways / 36)}.` }
  },
  (r) => {
    const n = randInt(r, 2, 8)
    const p = 1 - (5 / 6) ** n
    return { text: `Roll a die ${n} times. What's the chance of at least one six?`, p, explain: `1 − P(no sixes) = 1 − (5/6)^${n} = ${pct(p)}.` }
  },
  (r) => {
    const n = randInt(r, 4, 10)
    const k = randInt(r, 1, n - 1)
    const p = choose(n, k) / 2 ** n
    return { text: `Flip a fair coin ${n} times. What's the chance of exactly ${k} heads?`, p, explain: `C(${n},${k}) = ${choose(n, k)} arrangements out of 2^${n} = ${2 ** n}: ${pct(p)}.` }
  },
  (r) => {
    const red = randInt(r, 2, 7)
    const blue = randInt(r, 2, 7)
    const t = red + blue
    const p = (red / t) * ((red - 1) / (t - 1))
    return { text: `A bag holds ${red} red and ${blue} blue marbles. Draw two without replacement. What's the chance both are red?`, p, explain: `${red}/${t} × ${red - 1}/${t - 1} = ${pct(p)}.` }
  },
  (r) => {
    const red = randInt(r, 2, 7)
    const blue = randInt(r, 2, 7)
    const t = red + blue
    const p = (2 * red * blue) / (t * (t - 1))
    return { text: `A bag holds ${red} red and ${blue} blue marbles. Draw two without replacement. What's the chance you get one of each colour?`, p, explain: `2 × (${red}/${t} × ${blue}/${t - 1}) = ${pct(p)}.` }
  },
  (r) => {
    const n = randInt(r, 10, 45)
    let q = 1
    for (let i = 0; i < n; i++) q *= (365 - i) / 365
    return { text: `${n} people are in a room. What's the chance at least two share a birthday? (Ignore leap years.)`, p: 1 - q, explain: `1 − (365 × 364 × … × ${365 - n + 1}) / 365^${n} = ${pct(1 - q)}. More pairs than intuition expects: ${choose(n, 2)} of them.` }
  },
  () => {
    const p = 4 / 52 + 13 / 52 - 1 / 52
    return { text: `Draw one card from a standard 52-card deck. What's the chance it's a heart or a king?`, p, explain: `13 hearts + 4 kings − 1 (king of hearts counted twice) = 16/52 = ${pct(p)}.` }
  },
  () => {
    const p = (12 / 51)
    return { text: `Draw two cards from a shuffled deck. What's the chance they're the same suit?`, p, explain: `Whatever the first card, 12 of the remaining 51 match its suit: ${pct(p)}.` }
  },
  (r) => {
    const k = randInt(r, 2, 6)
    const p = (5 / 6) ** (k - 1) * (1 / 6)
    return { text: `You roll a die until you get a six. What's the chance the first six comes on roll ${k} exactly?`, p, explain: `(5/6)^${k - 1} × 1/6 = ${pct(p)}.` }
  },
  (r) => {
    const n = randInt(r, 3, 6)
    const p = 1 - (1 - 1 / n) ** n
    return { text: `${n} people each pick one of ${n} doors at random, independently. What's the chance door 1 is picked by at least one person?`, p, explain: `1 − ((${n}−1)/${n})^${n} = ${pct(p)}.` }
  },
  () => {
    const p = 1 / 3
    return {
      text: 'A family has two children and at least one is a boy. What’s the chance both are boys? (Boys and girls equally likely.)',
      p,
      explain: 'Equally likely families: BB, BG, GB, GG. Ruling out GG leaves 3, and only BB has two boys: 1/3 = 33.3%.',
    }
  },
  () => {
    const p = 2 / 3
    return {
      text: 'Game show: 3 doors, one hides a car. You pick door 1; the host, who knows, opens a goat door. What’s the chance you win if you switch?',
      p,
      explain: 'Your first pick is right 1/3 of the time, so switching wins the other 2/3 = 66.7%.',
    }
  },
  (r) => {
    const n = randInt(r, 3, 5)
    const p = 1 / [1, 1, 2, 6, 24, 120][n]
    return { text: `${n} letters are put into ${n} addressed envelopes at random. What's the chance every letter is in the right envelope?`, p, explain: `Only 1 of ${n}! = ${[1, 1, 2, 6, 24, 120][n]} orderings is correct: ${pct(p)}.` }
  },
  (r) => {
    const s = randInt(r, 10, 16)
    let ways = 0
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c >= s) ways++
    return { text: `Roll three dice. What's the chance the total is ${s} or more?`, p: ways / 216, explain: `${ways} of the 216 outcomes reach ${s}: ${pct(ways / 216)}.` }
  },
  (r) => {
    const prev = randInt(r, 1, 5)
    const sens = 0.9
    const fp = 0.05
    const p = (sens * prev) / 100 / ((sens * prev) / 100 + fp * (1 - prev / 100))
    return {
      text: `A condition affects ${prev}% of people. A test catches 90% of cases but also flags 5% of healthy people. You test positive. What's the chance you have it?`,
      p,
      explain: `Bayes: 0.9×${prev}% ÷ (0.9×${prev}% + 0.05×${100 - prev}%) = ${pct(p)}. False positives from the large healthy group dominate.`,
    }
  },
]

export function makeQuestions(seed: string, n = 5): OddsQ[] {
  const r = rngFor('odds', seed)
  return shuffle(r, GENS)
    .slice(0, n)
    .map((g) => g(r))
}

/** 100 at exact, ~61 at 10 percentage points off, ~14 at 20. */
export function oddsScore(guessPct: number, p: number): number {
  const err = Math.abs(guessPct - p * 100)
  return Math.round(100 * Math.exp(-0.5 * (err / 10) ** 2))
}

export function oddsParDiff(total: number): number {
  return Math.max(-3, Math.min(4, Math.round((300 - total) / 40)))
}
