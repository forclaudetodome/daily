import { rngFor, shuffle } from '../../lib/rng'

export function makeCode(seed: string): string {
  return shuffle(rngFor('cipher', seed), '0123456789'.split('')).slice(0, 4).join('')
}

/** Bulls (right digit, right place) and cows (right digit, wrong place). Codes have distinct digits. */
export function feedback(guess: string, code: string): { exact: number; near: number } {
  let exact = 0
  let near = 0
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === code[i]) exact++
    else if (code.includes(guess[i])) near++
  }
  return { exact, near }
}

export const CIPHER_PAR = 6

export function cipherParDiff(guesses: number, won: boolean, max: number): number {
  return won ? guesses - CIPHER_PAR : max + 1 - CIPHER_PAR
}
