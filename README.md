# DAILY

A personal daily games platform: twelve games with a new challenge every day (UK time), a golf-style **par** system across every game, streaks, statistics and shareable results. No accounts, no API keys, no costs. Everything runs in the browser and saves to the device.

## The games

| Game | Type | What it is |
|---|---|---|
| **Fives** | Words | Five-letter word deduction on 1–32 boards at once, with par that scales by board count |
| **Rarity** | Knowledge | Name valid answers that few people would think of. 21 built-in rounds plus a round creator |
| **Groups** | Words / logic | 16 words, four hidden groups of four |
| **Sense** | Perception | Five quick perception tests: count, angle, split, arc, shade |
| **Era** | Knowledge | Guess the year of seven historical moments |
| **Cipher** | Logic | Crack a four-digit code from exact/misplaced counts |
| **Margin** ✦ | Economics | Price a product for six weeks against a hidden demand curve, with a mid-game market shock |
| **Bust** ✦ | Probability | Push-your-luck card drawing against a shared daily deck |
| **Odds** ✦ | Probability | Estimate five exact probabilities (dice, cards, Bayes, birthdays…) |
| **Chain** ✦ | Words | Link two words through a chain of compound words |
| **Rank** ✦ | Geography | Order countries by a statistic with Wordle-style positional feedback |
| **Next** ✦ | Maths | Predict the next term of five sequences of rising difficulty |

✦ = original game. The others are independent implementations inspired by Wordle/Sedecordle, Krillion, NYT Connections, Perceptle, eraly.io and Mastermind. No branding, assets or code from those games is used.

## Run it locally

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (game logic, word lists, par maths, puzzle generators)
npm run build      # production build into dist/
```

## Deploy free on Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account (the free Hobby plan is enough).
2. **Add New → Project**, pick the `daily` repository, and click **Deploy**. Vercel detects Vite automatically (build `npm run build`, output `dist`).
3. Every push to the main branch redeploys. `vercel.json` makes deep links like `/play/fives` work.

No environment variables or API keys are needed.

## Dependencies

Runtime: `react`, `react-dom`. Build/dev: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss` + `@tailwindcss/vite`, `vitest`, `oxlint`. That's all.

## Daily challenges

- A day runs from midnight to midnight **Europe/London** (daylight saving handled by `Intl`). Day #1 is 15 December 2026 (`src/config.ts`).
- Every puzzle is generated from a seed of the date, so everyone gets the same puzzle on the same day and refreshing never regenerates it.
- Daily progress is saved after every move under a key that includes the date. Reloading resumes; a finished daily is recorded once and can't be replayed or overwritten.
- Practice mode uses random seeds and is stored separately. Past days can be played from the archive with `?date=YYYY-MM-DD` (they don't count for streaks).

## Making Rarity rounds (no API key)

Go to **Create → Rarity rounds**:

1. Enter a question (Method A) or a topic such as *A-level Edexcel Economics, market failure* (Method B), choose the number of answers and difficulty, and press **Generate**.
2. Pick one of three sources:
   - **Built-in knowledge bank**: matching built-in rounds, trimmed to your answer count.
   - **Generate with Claude (free)**: copy the ready-made prompt into a normal chat on claude.ai, paste the JSON reply back, and import it.
   - **Build it yourself**: type answers and rate each one's familiarity 1–5. The built-in model turns those ratings into rarity scores.
3. Review in the editor: edit names, add accepted spellings, delete wrong answers, add new ones, and adjust share % or rarity directly.
4. **Save**, **Save & play**, replay any time from the list, export as JSON, or schedule it as the daily round on a chosen date.

**Rarity maths.** Each answer has an estimated *share*, the % of players who would give it first. Rarity = `40 × log10(100 ÷ share)`, capped to 0–100, so halving an answer's popularity always adds about 12 points. Built-in rounds and Claude-generated rounds are labelled **AI-estimated**. The familiarity model is labelled as an estimate. Nothing is presented as measured survey data.

**Adding rounds for everyone.** Ask Claude in this project for new rounds. They are added as `scripts/rounds_part*.py` entries (or JSON in `src/games/rarity/rounds/`). Run `npm run rounds` to rebuild the JSON. New rounds join the daily rotation automatically.

## Project structure

```
src/
  config.ts              site name, epoch date, time zone (rename the site here)
  lib/                   date (London days), rng (seeded), storage (localStorage),
                         results/streaks, par system, settings, router, sharing
  components/            Nav, GameShell (daily/practice/archive, result card), UI kit
  pages/                 Home, Library, Stats, Create, Settings
  games/
    registry.ts          list of all games (metadata, rules, scoring)
    types.ts             GameProps / Finish contract
    <game>/              logic.ts (pure, unit-tested) + <Game>.tsx (UI) + data
scripts/                 sources for built-in Rarity rounds
```

## Adding a new game

1. Create `src/games/<id>/logic.ts` with pure functions: build the puzzle from a seed with `rngFor(...)` and score it. Add a `logic.test.ts`.
2. Create `src/games/<id>/<Name>.tsx` exporting a default component that takes `GameProps`:
   - generate the puzzle from `props.seed`;
   - keep all progress in `useGameState(props.stateKey, initial)` (this makes it refresh-safe);
   - when the game ends, call `props.onFinish({ won, parDiff, summary, raw, share })` once, in an effect.
3. Add an entry to `GAMES` in `src/games/registry.ts` (name, categories, rules, scoring, `lazy(() => import(...))`).

The shell handles daily/practice/archive modes, results, streaks, stats, sharing and the home page.

## Data and credits

- Fives guesses are validated against the ENABLE word list (public domain). Answers are common words from the intersection of ENABLE and the 20k most frequent English words ([first20hours/google-10000-english](https://github.com/first20hours/google-10000-english)), with plurals, names and unpleasant words removed. That leaves 1,210 answers, so the daily word doesn't repeat for over three years.
- Rank uses rounded, approximate country figures (c. 2023). Rounds only use countries whose values are far enough apart that small data differences can't change the order.
