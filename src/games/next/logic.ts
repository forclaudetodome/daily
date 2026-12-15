import { randInt, rngFor, type Rng } from '../../lib/rng'

export interface Seq {
  terms: number[] // shown terms followed by the answer as the last element
  rule: string
  tier: number
}

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]

type Gen = (r: Rng, n: number) => Seq

const T1: Gen[] = [
  (r, n) => {
    const a = randInt(r, -20, 40)
    const d = randInt(r, 2, 15) * (r() < 0.25 ? -1 : 1)
    return { terms: Array.from({ length: n }, (_, i) => a + d * i), rule: `Add ${d} each time.`, tier: 1 }
  },
  (r, n) => {
    const a = randInt(r, 1, 5)
    const q = randInt(r, 2, 3)
    return { terms: Array.from({ length: n }, (_, i) => a * q ** i), rule: `Multiply by ${q} each time.`, tier: 1 }
  },
]

const T2: Gen[] = [
  (r, n) => {
    const c = randInt(r, -5, 10)
    const s = randInt(r, 1, 4)
    return { terms: Array.from({ length: n }, (_, i) => (i + s) ** 2 + c), rule: `Squares ${s}², ${s + 1}², … ${c >= 0 ? 'plus' : 'minus'} ${Math.abs(c)}.`, tier: 2 }
  },
  (r, n) => {
    const a = randInt(r, 1, 10)
    const d0 = randInt(r, 1, 5)
    const dd = randInt(r, 1, 4)
    const t = [a]
    for (let i = 1; i < n; i++) t.push(t[i - 1] + d0 + dd * (i - 1))
    return { terms: t, rule: `The gaps grow by ${dd}: +${d0}, +${d0 + dd}, +${d0 + 2 * dd}, …`, tier: 2 }
  },
  (r, n) => {
    const k = randInt(r, 1, 4)
    return { terms: Array.from({ length: n }, (_, i) => ((i + k) * (i + k + 1)) / 2), rule: 'Triangular numbers: add 1 more each time than last time.', tier: 2 }
  },
]

const T3: Gen[] = [
  (r, n) => {
    const a = randInt(r, 1, 6)
    const b = randInt(r, 1, 6)
    const t = [a, b]
    for (let i = 2; i < n; i++) t.push(t[i - 1] + t[i - 2])
    return { terms: t, rule: 'Each term is the sum of the two before it.', tier: 3 }
  },
  (r, n) => {
    const a1 = randInt(r, 1, 20)
    const d1 = randInt(r, 2, 6)
    const a2 = randInt(r, 30, 60)
    const d2 = -randInt(r, 2, 6)
    return { terms: Array.from({ length: n }, (_, i) => (i % 2 === 0 ? a1 + d1 * (i / 2) : a2 + d2 * ((i - 1) / 2))), rule: `Two interleaved sequences: one adds ${d1}, the other subtracts ${-d2}.`, tier: 3 }
  },
  (r, n) => {
    const m = randInt(r, 2, 3)
    const c = randInt(r, -3, 3) || 1
    const t = [randInt(r, 1, 5)]
    for (let i = 1; i < n; i++) t.push(t[i - 1] * m + c)
    return { terms: t, rule: `Multiply by ${m}, then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.`, tier: 3 }
  },
]

const T4: Gen[] = [
  (r, n) => {
    const s = randInt(r, 0, 6)
    const k = randInt(r, 1, 3)
    const c = randInt(r, 0, 3)
    return { terms: Array.from({ length: n }, (_, i) => PRIMES[s + i] * k + c), rule: `Primes${k > 1 ? ` × ${k}` : ''}${c ? ` + ${c}` : ''}.`, tier: 4 }
  },
  (r, n) => {
    const s = randInt(r, 1, 3)
    return { terms: Array.from({ length: n }, (_, i) => (i + s) ** 3), rule: 'Cubes.', tier: 4 }
  },
  (r, n) => {
    const a = randInt(r, 2, 6)
    const t = [a]
    for (let i = 1; i < n; i++) t.push(i % 2 === 1 ? t[i - 1] * 2 : t[i - 1] + 3)
    return { terms: t, rule: 'Alternately double, then add 3.', tier: 4 }
  },
  (_r, n) => {
    const t = [1]
    for (let i = 1; i < n; i++) t.push(t[i - 1] * (i + 1))
    return { terms: t, rule: 'Factorials: multiply by 2, then 3, then 4, …', tier: 4 }
  },
  (r, n) => {
    const a = randInt(r, 1, 3)
    const t = [a, a + 1, a + 2]
    for (let i = 3; i < n; i++) t.push(t[i - 1] + t[i - 2] + t[i - 3])
    return { terms: t, rule: 'Each term is the sum of the three before it.', tier: 4 }
  },
]

export function makeSequences(seed: string, hard: boolean): Seq[] {
  const r = rngFor('next', seed)
  const shown = hard ? 5 : 6
  const pick = (g: Gen[]) => g[Math.floor(r() * g.length)](r, shown + 1)
  return [pick(T1), pick(T2), pick(T2), pick(T3), pick(T4)]
}

export function differences(xs: number[]): number[] {
  return xs.slice(1).map((x, i) => x - xs[i])
}

export const NEXT_PAR = 2
