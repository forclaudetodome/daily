import { lazy, Suspense, useEffect } from 'react'
import { SITE_NAME } from './config'
import { GameShell } from './components/GameShell'
import { Nav } from './components/Nav'
import { Toast } from './components/ui'
import { useToastHost } from './components/toast'
import { GAME_BY_ID } from './games/registry'
import { applyTheme, useSettings } from './lib/settings'
import { useLocation } from './lib/router'
import Home from './pages/Home'
import Library from './pages/Library'
const Stats = lazy(() => import('./pages/Stats'))
const Create = lazy(() => import('./pages/Create'))
const SettingsPage = lazy(() => import('./pages/Settings'))
import NotFound from './pages/NotFound'

export default function App() {
  const { path, search } = useLocation()
  const [settings] = useSettings()
  const toastMsg = useToastHost()

  useEffect(() => {
    applyTheme(settings.theme)
    if (settings.theme !== 'system') return
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const fn = () => applyTheme('system')
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [settings.theme])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion)
  }, [settings.reduceMotion])

  let page: React.ReactNode
  const gameMatch = path.match(/^\/play\/([\w-]+)\/?$/)
  if (path === '/' || path === '') page = <Home />
  else if (path.startsWith('/games')) page = <Library />
  else if (path.startsWith('/stats')) page = <Stats />
  else if (path.startsWith('/create')) page = <Create search={search} />
  else if (path.startsWith('/settings')) page = <SettingsPage />
  else if (gameMatch && GAME_BY_ID[gameMatch[1]]) page = <GameShell key={gameMatch[1]} game={GAME_BY_ID[gameMatch[1]]} search={search} />
  else page = <NotFound />

  useEffect(() => {
    const g = gameMatch && GAME_BY_ID[gameMatch[1]]
    document.title = g ? `${g.name} · ${SITE_NAME}` : SITE_NAME
  }, [path, gameMatch])

  return (
    <div className="min-h-dvh">
      <Nav path={path} />
      <main className={path.startsWith('/play') ? '' : 'pb-20 sm:pb-8'}>
        <Suspense fallback={<div className="py-24 text-center text-ink-3">Loading…</div>}>{page}</Suspense>
      </main>
      <Toast message={toastMsg} />
    </div>
  )
}
