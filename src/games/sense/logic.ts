import { randInt, rngFor } from '../../lib/rng'

/** Smooth fall-off: 100 at zero error, ~61 at one "tolerance", ~14 at two. */
export function bell(error: number, tolerance: number): number {
  return Math.round(100 * Math.exp(-0.5 * (error / tolerance) ** 2))
}

export interface CountTest { kind: 'count'; dots: { x: number; y: number; r: number }[] }
export interface AngleTest { kind: 'angle'; target: number }
export interface SplitTest { kind: 'split'; x0: number; x1: number; num: number; den: number; fromLeft: boolean }
export interface ArcTest { kind: 'arc'; vx: number; vy: number; g: number; x0: number; y0: number; showFrac: number }
export interface ShadeTest { kind: 'shade'; hue: number; light: number }
export type SenseTest = CountTest | AngleTest | SplitTest | ArcTest | ShadeTest

export const W = 400
export const H = 280
export const GROUND = 250

export function makeTests(seed: string): SenseTest[] {
  const r = rngFor('sense', seed)
  // Count: non-overlapping dots
  const n = randInt(r, 32, 88)
  const dots: CountTest['dots'] = []
  let guard = 0
  while (dots.length < n && guard++ < 20000) {
    const d = { x: 12 + r() * (W - 24), y: 12 + r() * (H - 24), r: 3 + r() * 3 }
    if (dots.every((o) => (o.x - d.x) ** 2 + (o.y - d.y) ** 2 > (o.r + d.r + 3) ** 2)) dots.push(d)
  }
  const target = randInt(r, 8, 172)
  const dens = [3, 4, 5, 7, 8, 9, 10]
  const den = dens[randInt(r, 0, dens.length - 1)]
  const num = randInt(r, 1, den - 1)
  const x0 = randInt(r, 20, 90)
  const x1 = randInt(r, 310, 380)
  // Arc: launched from the left; lands somewhere in the right 60%.
  const g = 0.35
  const vx = 2.2 + r() * 1.6
  const vy = -(5.2 + r() * 2.2)
  return [
    { kind: 'count', dots },
    { kind: 'angle', target },
    { kind: 'split', x0, x1, num, den, fromLeft: r() < 0.5 },
    { kind: 'arc', vx, vy, g, x0: 20, y0: GROUND - 10 - r() * 60, showFrac: 0.38 },
    { kind: 'shade', hue: randInt(r, 0, 359), light: randInt(r, 18, 82) },
  ]
}

export function arcLanding(t: ArcTest): number {
  // y(t) = y0 + vy t + g t²/2 = GROUND  → solve for t > 0
  const a = t.g / 2
  const b = t.vy
  const c = t.y0 - GROUND
  const time = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)
  return t.x0 + t.vx * time
}

export function arcPoint(t: ArcTest, time: number) {
  return { x: t.x0 + t.vx * time, y: t.y0 + t.vy * time + (t.g * time * time) / 2 }
}

export function splitTarget(t: SplitTest): number {
  const f = t.num / t.den
  return t.fromLeft ? t.x0 + (t.x1 - t.x0) * f : t.x1 - (t.x1 - t.x0) * f
}

export function scoreTest(t: SenseTest, answer: number): { score: number; error: string } {
  switch (t.kind) {
    case 'count': {
      const n = t.dots.length
      return { score: bell(Math.abs(answer - n) / n, 0.15), error: `${n} dots (you said ${answer})` }
    }
    case 'angle':
      return { score: bell(Math.abs(answer - t.target), 5), error: `${Math.abs(Math.round(answer - t.target))}° off` }
    case 'split': {
      const err = Math.abs(answer - splitTarget(t)) / (t.x1 - t.x0)
      return { score: bell(err, 0.03), error: `${(err * 100).toFixed(1)}% of the line off` }
    }
    case 'arc': {
      const err = Math.abs(answer - arcLanding(t)) / W
      return { score: bell(err, 0.04), error: `${(err * 100).toFixed(1)}% of the width off` }
    }
    case 'shade':
      return { score: bell(Math.abs(answer - t.light), 5), error: `${Math.abs(answer - t.light)} lightness points off` }
  }
}

export function senseParDiff(avg: number): number {
  return Math.max(-3, Math.min(4, Math.round((70 - avg) / 8)))
}
