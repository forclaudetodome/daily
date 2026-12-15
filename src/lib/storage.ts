import { useCallback, useEffect, useState } from 'react'
import { STORAGE_PREFIX } from '../config'

/**
 * Thin localStorage layer. Every persisted value goes through here, so swapping to
 * IndexedDB or a server-backed store later (accounts, leaderboards) means changing one file.
 */

const listeners = new Map<string, Set<() => void>>()

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: progress just won't persist */
  }
  listeners.get(key)?.forEach((fn) => fn())
}

export function remove(key: string): void {
  localStorage.removeItem(STORAGE_PREFIX + key)
  listeners.get(key)?.forEach((fn) => fn())
}

export function keysWithPrefix(prefix: string): string[] {
  const out: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(STORAGE_PREFIX + prefix)) out.push(k.slice(STORAGE_PREFIX.length))
  }
  return out
}

export function subscribe(key: string, fn: () => void): () => void {
  if (!listeners.has(key)) listeners.set(key, new Set())
  listeners.get(key)!.add(fn)
  return () => listeners.get(key)!.delete(fn)
}

/** React state that persists to localStorage and stays in sync across components. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => load(key, fallback))
  useEffect(() => {
    setValue(load(key, fallback))
    return subscribe(key, () => setValue(load(key, fallback)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(load(key, fallback)) : v
      save(key, next)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  return [value, set]
}
