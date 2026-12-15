import type { ComponentType, LazyExoticComponent, ReactNode } from 'react'
import type { GameResult, Mode } from '../lib/results'
import type { Settings } from '../lib/settings'

export type Category = 'Words' | 'Mathematics' | 'Logic' | 'Knowledge' | 'Geography' | 'Strategy' | 'Perception' | 'Original'

export interface Finish {
  won: boolean
  parDiff: number
  summary: string
  raw: number
  share: string
  lowerIsBetter?: boolean
  points?: number
}

export interface GameProps {
  mode: Mode
  /** Puzzle date (London). Practice uses today's date. */
  dateKey: string
  /** Daily challenge number for dateKey. */
  day: number
  /** Deterministic seed for generating the puzzle. */
  seed: string
  /** Storage key for in-progress state; games persist under this so refreshes never reset them. */
  stateKey: string
  settings: Settings
  /** Optional sub-selection (e.g. a Rarity round id). */
  variant?: string
  onFinish: (f: Finish) => void
}

export interface GameMeta {
  id: string
  name: string
  tagline: string
  categories: Category[]
  /** 'original' = invented for this site; otherwise the game that inspired it. */
  origin: { kind: 'original' } | { kind: 'inspired'; by: string; url?: string }
  minutes: number
  /** Short single glyph or SVG shown on cards. */
  glyph: ReactNode
  hue: string
  howTo: string[]
  scoring: string[]
  practice: boolean
  component: LazyExoticComponent<ComponentType<GameProps>>
}

export type { GameResult, Mode }
