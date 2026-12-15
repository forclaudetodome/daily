import { dayNumber } from '../../lib/date'
import { load, save } from '../../lib/storage'
import { rngFor, shuffle } from '../../lib/rng'

export interface RarityAnswer {
  name: string
  /** Estimated % of players who would give this answer first. */
  share: number
  aliases?: string[]
}

export interface RarityRound {
  id: string
  prompt: string
  topic?: string
  difficulty: 'easy' | 'medium' | 'hard'
  /** Where the rarity numbers come from. */
  source: 'ai-estimated' | 'estimated' | 'manual' | 'data'
  /** Human-readable explanation of how rarity was determined. */
  method: string
  answers: RarityAnswer[]
  /** Custom rounds only: a London date on which this round replaces the built-in daily. */
  dailyDate?: string
  custom?: boolean
  createdAt?: number
}

export type RarityMode = 'classic' | 'single' | 'ten' | 'timed' | 'versus'

export const MODES: { id: RarityMode; name: string; desc: string }[] = [
  { id: 'classic', name: 'Classic', desc: 'Give 3 valid answers. Rarer scores more.' },
  { id: 'single', name: 'Single', desc: 'One answer. Make it count.' },
  { id: 'ten', name: 'Ten', desc: 'Find ten valid answers.' },
  { id: 'timed', name: 'Timed', desc: '60 seconds. As many as you can.' },
  { id: 'versus', name: 'Versus', desc: 'Two players, pass and play. Five answers each, no repeats.' },
]

// ---------- rarity maths ----------

/**
 * Rarity is a log scale of estimated share: 40 × log10(100 / share%), capped to 0–100.
 * 50% → 12, 10% → 40, 1% → 80, 0.32% or rarer → 100. A log scale matches how surprise works:
 * halving how often an answer is given always adds the same number of points (~12).
 */
export function rarityFromShare(share: number): number {
  if (!(share > 0)) return 100
  return Math.max(0, Math.min(100, Math.round(40 * Math.log10(100 / share))))
}

export function shareFromRarity(rarity: number): number {
  return +(100 / Math.pow(10, Math.max(0, Math.min(100, rarity)) / 40)).toPrecision(2)
}

/**
 * Transparent estimator for custom rounds with no data. Each answer gets a familiarity rating
 * (5 = the first thing most people say … 1 = specialist knowledge). Weights grow ×3 per level,
 * a rough Zipf-like curve, and are normalised over the whole pool, so a bigger pool makes every
 * answer rarer, and the obvious answers soak up most of the share.
 */
export const FAMILIARITY_WEIGHTS = [0, 0.4, 1.2, 3.6, 11, 33]
export function estimateShares(familiarity: number[]): number[] {
  const w = familiarity.map((f) => FAMILIARITY_WEIGHTS[Math.max(1, Math.min(5, Math.round(f)))])
  const total = w.reduce((a, b) => a + b, 0) || 1
  return w.map((x) => +((x / total) * 100).toPrecision(2))
}

export const ESTIMATOR_METHOD =
  'Estimated with the built-in familiarity model: each answer was rated 1–5 for how readily people would think of it; weights (×3 per level) were normalised across the answer pool to give each answer’s share, and rarity = 40 × log10(100 ÷ share). This is an estimate, not measured data.'

export function sortedByCommon(round: RarityRound): RarityAnswer[] {
  return round.answers.slice().sort((a, b) => b.share - a.share)
}

/** What an average player scores per answer: rarity weighted by how often each answer is given. */
export function typicalRarity(round: RarityRound): number {
  const total = round.answers.reduce((s, a) => s + a.share, 0) || 1
  return round.answers.reduce((s, a) => s + (a.share / total) * rarityFromShare(a.share), 0)
}

export function suggestDifficulty(round: Pick<RarityRound, 'answers'>): RarityRound['difficulty'] {
  // Few answers, or most of the share in a handful of obvious answers, means it's easy to score well.
  const n = round.answers.length
  const top3 = round.answers
    .map((a) => a.share)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((a, b) => a + b, 0)
  const total = round.answers.reduce((s, a) => s + a.share, 0) || 1
  const concentration = top3 / total
  if (n >= 45 && concentration > 0.45) return 'easy'
  if (n < 25 || concentration < 0.25) return 'hard'
  return 'medium'
}

// ---------- matching ----------

export function normalise(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+#]+/g, ' ')
    .replace(/^(the|a|an) /, '')
    .trim()
}

function lev(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[b.length]
}

/** Find the answer a player meant, tolerating case, accents, "the", and small typos. */
export function matchAnswer(round: RarityRound, input: string): RarityAnswer | null {
  const q = normalise(input)
  if (!q) return null
  const forms = (a: RarityAnswer) => [a.name, ...(a.aliases ?? [])].map(normalise)
  for (const a of round.answers) if (forms(a).includes(q)) return a
  // Allow a missing trailing "s" (plurals) and small typos on longer words.
  for (const a of round.answers) {
    for (const f of forms(a)) {
      if (f === q + 's' || f + 's' === q) return a
      const tol = f.length >= 10 ? 2 : f.length >= 6 ? 1 : 0
      if (tol && lev(f, q) <= tol) return a
    }
  }
  return null
}

// ---------- scoring ----------

export function neededAnswers(mode: RarityMode): number {
  return mode === 'single' ? 1 : mode === 'ten' ? 10 : mode === 'classic' ? 3 : mode === 'versus' ? 5 : 6
}

/**
 * Par diff from how far your average rarity sits between a typical player (0) and the maximum
 * of 100 (1). Missing answers count as 0. Par needs 30% of the way; Eagle 85%.
 */
export function rarityRelative(score: number, round: RarityRound, mode: RarityMode): number {
  const typical = typicalRarity(round)
  const avg = score / neededAnswers(mode)
  return (avg - typical) / Math.max(1, 100 - typical)
}

export function rarityParDiff(score: number, round: RarityRound, mode: RarityMode): number {
  const r = rarityRelative(score, round, mode)
  if (r >= 0.85) return -2
  if (r >= 0.6) return -1
  if (r >= 0.3) return 0
  if (r >= 0) return 1
  if (r >= -0.4) return 2
  return 3
}

// ---------- round library ----------

const BUILT_IN: RarityRound[] = Object.values(import.meta.glob<{ default: RarityRound }>('./rounds/*.json', { eager: true }))
  .map((m) => m.default)
  .sort((a, b) => a.id.localeCompare(b.id))

export function builtInRounds(): RarityRound[] {
  return BUILT_IN
}

export function customRounds(): RarityRound[] {
  return load<RarityRound[]>('rarity:rounds', [])
}

export function saveCustomRound(r: RarityRound) {
  const list = customRounds().filter((x) => x.id !== r.id)
  save('rarity:rounds', [...list, { ...r, custom: true }])
}

export function deleteCustomRound(id: string) {
  save(
    'rarity:rounds',
    customRounds().filter((x) => x.id !== id),
  )
}

export function allRounds(): RarityRound[] {
  return [...customRounds(), ...BUILT_IN]
}

export function findRound(id: string | undefined): RarityRound | undefined {
  return id ? allRounds().find((r) => r.id === id) : undefined
}

const ROTATION = shuffle(rngFor('rarity-rotation-v1'), BUILT_IN.map((r) => r.id))

/** The daily round: a custom round you scheduled for this date, otherwise the built-in rotation. */
export function dailyRound(dateKey: string): RarityRound {
  const scheduled = customRounds().find((r) => r.dailyDate === dateKey)
  if (scheduled) return scheduled
  const id = ROTATION[(dayNumber(dateKey) - 1 + ROTATION.length * 1000) % ROTATION.length]
  return BUILT_IN.find((r) => r.id === id)!
}

// ---------- generation without an API ----------

const STOP = new Set('a an the of and in on to for name with by from about at as is are be or level gcse alevel a-level edexcel aqa ocr ib'.split(' '))

function tokens(s: string): string[] {
  return normalise(s)
    .split(' ')
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => t.replace(/(ies)$/, 'y').replace(/s$/, ''))
}

/**
 * Method A/B without an AI call: search the built-in knowledge bank for rounds matching the
 * question or topic. Scores prompt/topic overlap highly and answer-name overlap lower.
 */
export function searchBank(query: string): { round: RarityRound; score: number }[] {
  const q = tokens(query)
  if (!q.length) return []
  return BUILT_IN.map((round) => {
    const head = new Set(tokens(`${round.prompt} ${round.topic ?? ''} ${round.id}`))
    const body = new Set(round.answers.flatMap((a) => tokens(a.name)))
    let score = 0
    for (const t of q) {
      if (head.has(t)) score += 3
      else if ([...head].some((h) => h.length > 3 && (h.startsWith(t) || t.startsWith(h)))) score += 1.5
      if (body.has(t)) score += 1
    }
    return { round, score: score / Math.sqrt(q.length) }
  })
    .filter((x) => x.score >= 1.5)
    .sort((a, b) => b.score - a.score)
}

/** Trim a round to the N best-known answers (the obscure tail becomes invalid). */
export function trimRound(round: RarityRound, n: number): RarityRound {
  if (n >= round.answers.length) return round
  return { ...round, answers: sortedByCommon(round).slice(0, n) }
}

/** A prompt the player can paste into any free chat assistant to generate a round as JSON. */
export function claudePrompt(input: string, kind: 'question' | 'topic', count: number, difficulty: string): string {
  return `Create a round for a rarity quiz game (like "name something; rarer valid answers score more").
${kind === 'question' ? `The question is: "${input}"` : `The topic is: "${input}". First write one clear "Name a …" question about this topic that has many valid answers (concepts, people, policies, examples, definitions as appropriate).`}
Difficulty: ${difficulty}. Give about ${count} valid answers, as comprehensive as possible.

For each answer estimate "share": the percentage of ordinary players who would give that answer FIRST. Consider how famous it is, how obvious a fit it is for the question, the size of the answer pool, and whether an average player would know it. Shares should roughly sum to 100. Add "aliases" for common alternative spellings/names.

Reply with ONLY this JSON, no commentary:
{"prompt": "Name a …", "topic": "…", "difficulty": "${difficulty}", "method": "One or two sentences on how you estimated the shares.", "answers": [{"name": "…", "share": 12.5, "aliases": ["…"]}]}`
}

export type ImportResult = { ok: true; round: RarityRound } | { ok: false; error: string }

/** Validate pasted/uploaded JSON into a round. Accepts a full round or the generator's reply. */
export function parseRoundJson(text: string): ImportResult {
  let data: unknown
  try {
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    data = JSON.parse(start >= 0 ? text.slice(start, end + 1) : text)
  } catch {
    return { ok: false, error: 'That isn’t valid JSON. Paste only the JSON object.' }
  }
  const d = data as Partial<RarityRound> & { answers?: unknown }
  if (!d || typeof d.prompt !== 'string' || !d.prompt.trim()) return { ok: false, error: 'Missing "prompt".' }
  if (!Array.isArray(d.answers) || d.answers.length < 3) return { ok: false, error: 'Need at least 3 answers.' }
  const answers: RarityAnswer[] = []
  const seen = new Set<string>()
  for (const raw of d.answers as unknown as Record<string, unknown>[]) {
    const name = typeof raw?.name === 'string' ? raw.name.trim() : ''
    const share = Number(raw?.share ?? (typeof raw?.rarity === 'number' ? shareFromRarity(raw.rarity as number) : NaN))
    if (!name || !(share > 0)) continue
    const key = normalise(name)
    if (seen.has(key)) continue
    seen.add(key)
    const aliases = Array.isArray(raw.aliases) ? (raw.aliases as unknown[]).filter((x): x is string => typeof x === 'string' && !!x.trim()) : undefined
    answers.push({ name, share: Math.min(100, share), ...(aliases?.length ? { aliases } : {}) })
  }
  if (answers.length < 3) return { ok: false, error: 'Fewer than 3 usable answers (each needs a name and a share > 0).' }
  const difficulty = d.difficulty === 'easy' || d.difficulty === 'hard' || d.difficulty === 'medium' ? d.difficulty : suggestDifficulty({ answers })
  return {
    ok: true,
    round: {
      id: d.id && typeof d.id === 'string' ? d.id : `custom-${Date.now().toString(36)}`,
      prompt: d.prompt.trim(),
      topic: typeof d.topic === 'string' ? d.topic : undefined,
      difficulty,
      source: d.source === 'manual' || d.source === 'data' || d.source === 'estimated' ? d.source : 'ai-estimated',
      method: typeof d.method === 'string' && d.method.trim() ? `AI-estimated: ${d.method.trim()}` : 'AI-estimated shares from an external assistant; not measured data.',
      answers,
    },
  }
}
