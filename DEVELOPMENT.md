# DEVELOPMENT.md

Working log and plan for DAILY. Read this first when resuming work.

## Status (15 Dec 2026)

All 12 games are playable end to end in daily and practice modes. Unit tests pass (`npm test`: 36 tests). An automated browser run plays every game to completion with no console errors, and a reload keeps a finished daily finished.

## Decisions

- **Stack:** Vite + React 19 + TypeScript + Tailwind v4, deployed as a static SPA on Vercel. Next.js isn't needed: there is no server code, since the owner chose zero API keys and zero spend. A tiny History-API router (`lib/router.ts`) replaces react-router.
- **Persistence:** localStorage through `lib/storage.ts` only. Results are rows shaped for a future backend (`GameResult`), so accounts and leaderboards can sync them later without changing games.
- **Daily system:** London date → `dayNumber` → seeded RNG (`rngFor(game, date)`). Word, Rarity and Era rotations use fixed permutations indexed by day number, so there are no repeats within a cycle.
- **Par:** every game reports `parDiff` (strokes vs par). Labels: Albatross ≤ −3, Eagle −2, Birdie −1, Par 0, Bogey +1, Double +2, Triple +3. Points 0–100 for combined daily totals come from `pointsFromDiff` or a game-specific normalisation.
- **Fives fairness:** par per board count (1→4, 2→6, 4→8, 8→12, 16→20; else boards+4). Guesses allowed = boards + 5. Unsolved boards cost max guesses + 2 each. Because par scales with boards, a −1 on 16 boards is the same achievement band as a −1 on 1 board. All of this is configurable in Settings.
- **Rarity without AI calls:** built-in bank (21 rounds, AI-estimated shares written by Claude), a copy-paste prompt for free claude.ai, and a transparent familiarity model. Rarity = 40·log10(100/share).

## Research notes (reference games)

- Wordle: 6 guesses, green/yellow/grey, two-pass duplicate handling. Secordle-style multi-boards: one guess hits every board, boards + 5 guesses.
- Krillion: answer-rarity scoring, where obscure but valid answers are rewarded.
- Connections: 16 words, 4 groups, 4 mistakes, colour-coded difficulty, "one away".
- Perceptle: five perception tests (count, track, angle, tempo, split) with a smooth fall-off score. DAILY's Sense swaps tempo for a shade-memory test, since audio is awkward on phones.
- eraly.io: seven historical moments a day, guess the year, 25s timer, score out of 700. DAILY's Era uses one event per era and a tolerance that widens with age.

## Original game designs

1. **Margin (economics):** hidden linear demand Q = a − bP and a known cost. Six weekly prices. A shock at week 4 or 5 (demand ×0.65–1.4, or a cost change) forces re-estimation. Score = profit ÷ optimal profit.
2. **Bust (probability/strategy):** 40-card daily deck, 5 rounds. A repeated value busts the round. Bank 6+ cards for double points. Bust chance and a remaining-card tracker are shown. Par = a 35%-threshold strategy on the same deck.
3. **Odds (probability):** 15 generators with exact answers (dice, coins, urns, birthdays, Monty Hall, Bayes, derangements…). Gaussian scoring on percentage-point error.
4. **Chain (relationships):** about 500 compound pairs form a graph. A daily random walk of 6 words. Any word that links both neighbours is accepted. Strokes for revealed letters and wrong guesses.
5. **Rank (geography/deduction):** order 5 countries by a stat, with positional feedback and locked greens. Countries are chosen with enforced separation so approximate data can't flip the order.
6. **Next (maths/patterns):** five sequences from tiered generators (arithmetic → factorial/tribonacci). A miss reveals the first differences.

## Outstanding / ideas

- [ ] More Groups content (about 100 groups now). Level 4 is the thinnest (16).
- [ ] More Era events (149) and more Rarity rounds: ask Claude to generate them and commit.
- [ ] Optional drag-and-drop in Rank (arrows work now and are accessible).
- [ ] Optional cloud sync / leaderboards (`GameResult` rows are ready). It would need a backend, such as Vercel KV/Postgres.
- [ ] PWA manifest for an installable home-screen app.
- [ ] Lint warnings from the React compiler rules (manual memo deps in Fives, `Date.now` in render for timers) are harmless but could be tidied.
