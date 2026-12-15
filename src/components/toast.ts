import { useCallback, useEffect, useState } from 'react'

let setter: ((m: string | null) => void) | null = null
let timer: ReturnType<typeof setTimeout> | undefined

/** Show a short message at the top of the screen. */
export function toast(message: string, ms = 1600) {
  setter?.(message)
  clearTimeout(timer)
  timer = setTimeout(() => setter?.(null), ms)
}

export function useToastHost() {
  const [msg, setMsg] = useState<string | null>(null)
  const set = useCallback((m: string | null) => setMsg(m), [])
  useEffect(() => {
    setter = set
    return () => {
      setter = null
    }
  }, [set])
  return msg
}
