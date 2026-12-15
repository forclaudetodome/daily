import { lazy } from 'react'
import { todayKey } from '../lib/date'
import { getSettings, type Settings } from '../lib/settings'
import type { GameResult } from '../lib/results'
import type { GameMeta } from './types'

/**
 * Every game on the site. To add a game: create a folder under src/games/<id>/ with a default-
 * exported component that takes GameProps, then add an entry here. See DEVELOPMENT.md.
 */
export const GAMES: GameMeta[] = [
  {
    id: 'fives',
    name: 'Fives',
    tagline: 'Find the hidden five-letter word, or solve up to 32 at once with every guess shared.',
    categories: ['Words', 'Logic'],
    origin: { kind: 'inspired', by: 'Wordle and Sedecordle' },
    minutes: 4,
    glyph: 'F',
    hue: '#3f8f6b',
    practice: true,
    howTo: [
      'Pick how many boards to play (1 to 32). Each board hides a different common five-letter word.',
      'Type a word and press Enter. Every guess is applied to every unsolved board at once.',
      'Green: right letter, right spot. Yellow: in the word, wrong spot. Grey: not in the word.',
      'You get boards + 5 guesses (one more on Easy). Hard mode (single board) forces you to reuse revealed hints.',
      'With 2 to 4 boards, each keyboard key is split to show its colour on every board.',
    ],
    scoring: [
      'Par scales with the board count: 1 board = 4, 2 = 6, 4 = 8, 8 = 12, 16 = 20 (boards + 4 otherwise). Change it in Settings.',
      'Strokes = guesses used. If boards are left unsolved, strokes = all guesses + 2 per unsolved board.',
      'Strokes minus par gives your result: Eagle (−2), Birdie (−1), Par, Bogey (+1), Double bogey (+2).',
    ],
    component: lazy(() => import('./fives/Fives')),
  },
  {
    id: 'rarity',
    name: 'Rarity',
    tagline: 'Name something that fits the prompt. The fewer people who would think of it, the more it scores.',
    categories: ['Knowledge', 'Strategy'],
    origin: { kind: 'inspired', by: 'Krillion' },
    minutes: 3,
    glyph: 'R',
    hue: '#7c5fb0',
    practice: true,
    howTo: [
      'Each round has a prompt, like "Name a country in Africa", and a list of valid answers with rarity scores.',
      'Type answers one at a time. Invalid answers cost a life (3 lives; 4 on easy rounds). Repeats are free.',
      'Common answers score little. Obscure but correct answers score a lot.',
      'Modes: Classic (3 answers), Single (one shot), Ten (find ten), Timed (60 seconds).',
      'Make your own rounds in Create. Rarity values in built-in rounds are AI-estimated, not measured.',
    ],
    scoring: [
      'Rarity = 40 × log10(100 ÷ estimated % of players who’d give that answer), from 0 to 100. Your score is the total.',
      'Par compares your average rarity with a typical player’s (who mostly gives common answers): get 30% of the way from typical to 100 for Par, 60% for Birdie, 85% for Eagle.',
      'Missing answers (lives lost before you finish) count as 0.',
    ],
    component: lazy(() => import('./rarity/Rarity')),
  },
  {
    id: 'groups',
    name: 'Groups',
    tagline: 'Sixteen words, four hidden groups of four. Find the connections.',
    categories: ['Words', 'Logic'],
    origin: { kind: 'inspired', by: 'NYT Connections' },
    minutes: 4,
    glyph: '▦',
    hue: '#4b7bb0',
    practice: true,
    howTo: [
      'Select four words you think share a connection and press Submit.',
      'Groups are colour-coded by difficulty, from sand (straightforward) to plum (devious).',
      'Watch for red herrings: some words fit more than one group.',
      'You can make four mistakes. "One away" tells you three of your four are right.',
    ],
    scoring: ['Par is solving with one mistake. Zero mistakes is a Birdie; zero mistakes with the plum group found first is an Eagle.', 'Each extra mistake is one stroke over; failing is +3 or worse.'],
    component: lazy(() => import('./groups/Groups')),
  },
  {
    id: 'sense',
    name: 'Sense',
    tagline: 'Five quick tests of visual perception: count, angle, split, trajectory and shade.',
    categories: ['Perception'],
    origin: { kind: 'inspired', by: 'Perceptle', url: 'https://www.indiedb.com/games/perceptle' },
    minutes: 2,
    glyph: '◎',
    hue: '#c06a4a',
    practice: true,
    howTo: [
      'Count: dots flash for 1.5 seconds. Estimate how many there were.',
      'Angle: rotate the arm to match the angle shown in degrees.',
      'Split: tap where the stated fraction of the line falls.',
      'Arc: watch the ball’s path, then tap where it will land.',
      'Shade: pick the square whose shade is closest to the target.',
    ],
    scoring: ['Each test scores 0–100, falling off smoothly with your error.', 'Your score is the average. Par is 70; every 8 points above is one stroke under.'],
    component: lazy(() => import('./sense/Sense')),
  },
  {
    id: 'era',
    name: 'Era',
    tagline: 'Seven moments from history. Guess the year each one happened.',
    categories: ['Knowledge'],
    origin: { kind: 'inspired', by: 'eraly.io', url: 'https://eraly.io' },
    minutes: 3,
    glyph: '⌛',
    hue: '#a07a3a',
    practice: true,
    howTo: ['You’ll see seven events, one from each era, one at a time.', 'Type a year, nudge it with the buttons or drag the slider, then lock it in. Tick BC for ancient dates.', 'You have 30 seconds per event (45 on Easy, 20 on Hard). The clock starts when you press Start.'],
    scoring: ['Each event scores up to 100, falling off with distance. Older events are more forgiving: about 60 points at 8 years out for the 1960s, at 45 years for 1066.', 'Par is 420 of 700. Every 50 points above is a stroke under par.'],
    component: lazy(() => import('./era/Era')),
  },
  {
    id: 'cipher',
    name: 'Cipher',
    tagline: 'Crack a four-digit code using exact and misplaced digit counts.',
    categories: ['Logic', 'Mathematics'],
    origin: { kind: 'inspired', by: 'Mastermind / Bulls and Cows' },
    minutes: 3,
    glyph: '#',
    hue: '#2f6f8f',
    practice: true,
    howTo: [
      'The code is four different digits (0–9).',
      'After each guess you see ● for digits in the right place and ○ for right digits in the wrong place. You aren’t told which.',
      'You have 10 guesses. Tap a digit on the pad to cross it out as a note.',
    ],
    scoring: ['Par is 6 guesses. Each guess fewer is a stroke under; failing is +5.'],
    component: lazy(() => import('./cipher/Cipher')),
  },
  {
    id: 'margin',
    name: 'Margin',
    tagline: 'You run a stall for six weeks. Find the price that maximises profit from sales data alone.',
    categories: ['Original', 'Strategy', 'Mathematics'],
    origin: { kind: 'original' },
    minutes: 3,
    glyph: '£',
    hue: '#2f6f57',
    practice: true,
    howTo: [
      'Each day you sell a different product with a hidden straight-line demand curve and a known unit cost.',
      'Set a price for week 1. You see how many units sold and your profit.',
      'Use what you learn to set the next week’s price. Six weeks in total.',
      'Partway through, news hits: demand shifts or your unit cost changes. Re-learn the market.',
      'Tip: two price points reveal the line. Profit peaks halfway between cost and the price where demand hits zero.',
    ],
    scoring: [
      'Efficiency = your total profit ÷ the profit from charging the best price every week (knowing the hidden curve).',
      'Par is 85% efficiency. 93%+ is Birdie, 98%+ is Eagle (adjustable in Settings).',
    ],
    component: lazy(() => import('./margin/Margin')),
  },
  {
    id: 'bust',
    name: 'Bust',
    tagline: 'Draw cards, bank points, and don’t push your luck too far.',
    categories: ['Original', 'Strategy'],
    origin: { kind: 'original' },
    minutes: 3,
    glyph: '♠',
    hue: '#b0464b',
    practice: true,
    howTo: [
      'Five rounds, one shared daily deck of 1–10 in four suits (40 cards).',
      'Each round, draw cards one at a time. Your hand is worth the sum of its cards.',
      'Draw a value you already hold and you bust: the round scores 0.',
      'Bank at any time to keep the round’s total. The odds of busting are shown before each draw.',
      'Bank a hand of six or more cards for double points.',
      'Cards used are gone: the tracker shows what’s left in the deck.',
    ],
    scoring: [
      'Par is what a sensible fixed strategy (bank once the bust chance exceeds 35%) scores on the same deck.',
      'Every 10 points above par is a stroke under; every 10 below is a stroke over.',
    ],
    component: lazy(() => import('./bust/Bust')),
  },
  {
    id: 'odds',
    name: 'Odds',
    tagline: 'Five probability questions. Trust your gut, then see the exact answer.',
    categories: ['Original', 'Mathematics'],
    origin: { kind: 'original' },
    minutes: 3,
    glyph: '%',
    hue: '#5f6fb0',
    practice: true,
    howTo: [
      'Each question describes dice, coins, cards or draws from a bag.',
      'Estimate the probability with the slider (0–100%) and lock it in.',
      'The exact answer is revealed with a short explanation.',
    ],
    scoring: ['Each question scores 100 minus a penalty that grows with the error in percentage points (about 50 at 12 points off).', 'Par is 300 of 500; every 40 points above is a stroke under.'],
    component: lazy(() => import('./odds/Odds')),
  },
  {
    id: 'chain',
    name: 'Chain',
    tagline: 'Link two words through a chain of compound words.',
    categories: ['Original', 'Words'],
    origin: { kind: 'original' },
    minutes: 3,
    glyph: '⛓',
    hue: '#8f6a2f',
    practice: true,
    howTo: [
      'You see the first and last word of a chain. Each neighbouring pair forms a compound word or phrase: SUN → FLOWER → POT → LUCK.',
      'Fill the four missing links in order. Each shows its first letter. Any word that links both neighbours counts.',
      'Stuck? Reveal another letter, at a cost.',
    ],
    scoring: ['Each extra letter revealed is 1 stroke, each wrong guess is 1 stroke. Par is 2.', 'A clean solve with no help is an Eagle.'],
    component: lazy(() => import('./chain/Chain')),
  },
  {
    id: 'rank',
    name: 'Rank',
    tagline: 'Put five countries in order by a statistic. Feedback tells you which positions are right.',
    categories: ['Original', 'Geography', 'Knowledge'],
    origin: { kind: 'original' },
    minutes: 2,
    glyph: '↕',
    hue: '#3f7f8f',
    practice: true,
    howTo: [
      'Each round names a statistic (population, area, GDP per person, coastline, and more).',
      'Drag or use the arrows to order the five countries from highest to lowest. Submit to check.',
      'Correct positions lock in green. You have four attempts per round, three rounds a day.',
    ],
    scoring: ['Each round: attempts used (failing counts as 6). Par is 9 strokes across the three rounds.'],
    component: lazy(() => import('./rank/Rank')),
  },
  {
    id: 'next',
    name: 'Next',
    tagline: 'Spot the rule behind a number sequence and predict what comes next.',
    categories: ['Original', 'Mathematics', 'Logic'],
    origin: { kind: 'original' },
    minutes: 3,
    glyph: '→',
    hue: '#6f8f3f',
    practice: true,
    howTo: [
      'Five sequences, rising in difficulty. Type the next number.',
      'Two tries per sequence. After a miss you see the gaps between terms as a hint.',
      'Rules include arithmetic and geometric steps, interleaved sequences, squares, primes, Fibonacci-like sums and growing differences.',
    ],
    scoring: ['First-try solve: 0 strokes. Second try: 1. Miss: 2. Par is 2 strokes across the five; a clean sweep is an Eagle.'],
    component: lazy(() => import('./next/Next')),
  },
]

export const GAME_BY_ID: Record<string, GameMeta> = Object.fromEntries(GAMES.map((g) => [g.id, g]))

export function visibleGames(s: Settings = getSettings()): GameMeta[] {
  return GAMES.filter((g) => !s.hidden.includes(g.id))
}

/** The games that make up "today's set" for completion and streaks. */
export function dailyLineup(s: Settings = getSettings()): GameMeta[] {
  const vis = visibleGames(s)
  if (!s.dailyLineup.length) return vis
  return vis.filter((g) => s.dailyLineup.includes(g.id))
}

export function nextDailyGame(results: GameResult[], currentId: string, s: Settings = getSettings()): GameMeta | undefined {
  const today = todayKey()
  const lineup = dailyLineup(s)
  const doneIds = new Set(results.filter((r) => r.mode === 'daily' && r.dateKey === today).map((r) => r.gameId))
  const idx = lineup.findIndex((g) => g.id === currentId)
  const order = [...lineup.slice(idx + 1), ...lineup.slice(0, Math.max(0, idx))]
  return order.find((g) => !doneIds.has(g.id) && g.id !== currentId)
}
