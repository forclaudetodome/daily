import { linkProps } from '../lib/router'
import { Logo } from './ui'

const LINKS = [
  { to: '/', label: 'Home', icon: '⌂' },
  { to: '/games', label: 'All games', icon: '▦' },
  { to: '/stats', label: 'Statistics', icon: '▮' },
  { to: '/create', label: 'Create', icon: '+' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
]

export function Nav({ path }: { path: string }) {
  const active = (to: string) => (to === '/' ? path === '/' : path.startsWith(to))
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <a {...linkProps('/')} className="rounded-md" aria-label="Home">
            <Logo size="sm" />
          </a>
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
            {LINKS.map((l) => (
              <a
                key={l.to}
                {...linkProps(l.to)}
                aria-current={active(l.to) ? 'page' : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${active(l.to) ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:text-ink'}`}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      {/* Mobile tab bar (hidden while playing, so game controls own the bottom of the screen) */}
      {!path.startsWith('/play') && <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        {LINKS.map((l) => (
          <a
            key={l.to}
            {...linkProps(l.to)}
            aria-current={active(l.to) ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${active(l.to) ? 'text-ink' : 'text-ink-3'}`}
          >
            <span className="text-base leading-none" aria-hidden>
              {l.icon}
            </span>
            {l.label.replace('All games', 'Games').replace('Statistics', 'Stats')}
          </a>
        ))}
      </nav>}
    </>
  )
}
