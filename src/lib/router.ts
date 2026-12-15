import { useEffect, useState } from 'react'

/** A tiny History-API router: enough for a handful of routes without a dependency. */
export function navigate(to: string) {
  if (to === location.pathname + location.search) return
  history.pushState(null, '', to)
  window.dispatchEvent(new Event('daily:navigate'))
  window.scrollTo({ top: 0 })
}

export function useLocation() {
  const [loc, setLoc] = useState(() => ({ path: location.pathname, search: location.search }))
  useEffect(() => {
    const update = () => setLoc({ path: location.pathname, search: location.search })
    window.addEventListener('popstate', update)
    window.addEventListener('daily:navigate', update)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener('daily:navigate', update)
    }
  }, [])
  return loc
}

export function linkProps(to: string) {
  return {
    href: to,
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      navigate(to)
    },
  }
}
