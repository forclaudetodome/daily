import { load, save, useStored } from './storage'

export type Theme = 'system' | 'light' | 'dark'
export type Difficulty = 'easy' | 'normal' | 'hard'

export interface FivesSettings {
  /** Number of boards for the daily challenge. */
  dailyBoards: number
  /** Last chosen board count in practice. */
  practiceBoards: number
  /** Par for each board count. Missing counts fall back to the formula boards + 4. */
  par: Record<string, number>
  /** Extra guesses allowed beyond the number of boards (Secordle-style: boards + 5). */
  extraGuesses: number
  /** Strokes added for each board left unsolved. */
  unsolvedPenalty: number
  hardMode: boolean
}

export interface Settings {
  theme: Theme
  difficulty: Difficulty
  reduceMotion: boolean
  favourites: string[]
  hidden: string[]
  /** Game ids that are part of the daily set (counted for completion and streaks). Empty = all visible. */
  dailyLineup: string[]
  fives: FivesSettings
  /** Bands for continuous-score games: minimum % for eagle, birdie, par, bogey, double. */
  parBands: [number, number, number, number, number]
}

export const DEFAULT_FIVES_PAR: Record<string, number> = {
  '1': 4,
  '2': 6,
  '3': 7,
  '4': 8,
  '5': 9,
  '6': 10,
  '8': 12,
  '16': 20,
  '32': 36,
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  difficulty: 'normal',
  reduceMotion: false,
  favourites: [],
  hidden: [],
  dailyLineup: [],
  fives: {
    dailyBoards: 1,
    practiceBoards: 4,
    par: DEFAULT_FIVES_PAR,
    extraGuesses: 5,
    unsolvedPenalty: 2,
    hardMode: false,
  },
  parBands: [95, 85, 70, 55, 40],
}

function merge(s: Partial<Settings>): Settings {
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    fives: { ...DEFAULT_SETTINGS.fives, ...(s.fives ?? {}), par: { ...DEFAULT_FIVES_PAR, ...(s.fives?.par ?? {}) } },
  }
}

export function getSettings(): Settings {
  return merge(load<Partial<Settings>>('settings', {}))
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const [raw] = useStored<Partial<Settings>>('settings', {})
  const settings = merge(raw)
  const update = (patch: Partial<Settings>) => save('settings', { ...getSettings(), ...patch })
  return [settings, update]
}

export function fivesPar(s: FivesSettings, boards: number): number {
  return s.par[String(boards)] ?? boards + 4
}

export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}
