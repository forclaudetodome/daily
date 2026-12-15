import { useStored } from './storage'

/**
 * Persistent per-puzzle state. `stateKey` comes from the game shell and already encodes the
 * game, mode and seed, so daily progress survives refreshes and can't be reset by reloading.
 */
export function useGameState<T>(stateKey: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  return useStored<T>(stateKey, initial)
}
