import { EPOCH_DATE, TIME_ZONE } from '../config'

/** YYYY-MM-DD for a moment, in the configured time zone (Europe/London, DST-aware). */
export function dateKeyAt(d: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)!.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function todayKey(): string {
  return dateKeyAt(new Date())
}

function keyToUtcMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

/** Daily challenge number: EPOCH_DATE is #1. */
export function dayNumber(key: string): number {
  return Math.round((keyToUtcMs(key) - keyToUtcMs(EPOCH_DATE)) / 86400000) + 1
}

export function keyFromDayNumber(n: number): string {
  const d = new Date(keyToUtcMs(EPOCH_DATE) + (n - 1) * 86400000)
  return d.toISOString().slice(0, 10)
}

export function addDays(key: string, delta: number): string {
  return new Date(keyToUtcMs(key) + delta * 86400000).toISOString().slice(0, 10)
}

export function isValidKey(key: string | null | undefined): key is string {
  return !!key && /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(keyToUtcMs(key))
}

export function formatLong(key: string): string {
  return new Date(keyToUtcMs(key)).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatShort(key: string): string {
  return new Date(keyToUtcMs(key)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** Milliseconds until the next London midnight. */
export function msUntilReset(now: Date = new Date()): number {
  const today = dateKeyAt(now)
  // Step forward in 1-minute increments from a coarse estimate to find the boundary.
  let lo = now.getTime()
  let hi = lo + 26 * 3600000
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2)
    if (dateKeyAt(new Date(mid)) === today) lo = mid
    else hi = mid
  }
  return hi - now.getTime()
}
