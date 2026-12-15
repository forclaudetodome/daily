import { useEffect, useRef, type ReactNode } from 'react'
import { SITE_NAME } from '../config'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const v: Record<Variant, string> = {
    primary: 'bg-accent text-accent-ink hover:brightness-110 border border-transparent',
    secondary: 'bg-surface text-ink border border-line hover:bg-surface-2',
    ghost: 'text-ink-2 hover:text-ink hover:bg-surface-2 border border-transparent',
    danger: 'bg-surface text-bad border border-line hover:bg-surface-2',
  }
  const s = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' }[size]
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background,filter,opacity] disabled:opacity-40 ${v[variant]} ${s} ${className}`}
      {...rest}
    />
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    ref.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 anim-fade-in" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`card w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} max-h-[88dvh] overflow-y-auto rounded-b-none sm:rounded-b-[var(--radius)] p-6 anim-fade-up outline-none`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 h-8 w-8 rounded-full text-ink-2 hover:bg-surface-2">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const letters = SITE_NAME.split('')
  const box = { sm: 'h-6 w-6 text-[13px] rounded-[5px]', md: 'h-9 w-9 text-lg rounded-[8px]', lg: 'h-14 w-14 text-3xl sm:h-16 sm:w-16 sm:text-4xl rounded-[12px]' }[size]
  const tones = ['bg-ink text-bg', 'bg-ink text-bg', 'bg-correct text-white', 'bg-ink text-bg', 'bg-ink text-bg']
  return (
    <span className="inline-flex gap-[3px] select-none" aria-label={SITE_NAME}>
      {letters.map((l, i) => (
        <span key={i} className={`${box} ${tones[i % tones.length]} inline-flex items-center justify-center font-extrabold tracking-tight`}>
          {l}
        </span>
      ))}
    </span>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="min-w-0">
      <div className="text-2xl font-semibold tabular leading-tight">{value}</div>
      <div className="text-xs text-ink-2 mt-0.5">{label}</div>
      {hint && <div className="text-[11px] text-ink-3">{hint}</div>}
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-3">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-2">{children}</h2>
      {action}
    </div>
  )
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div role="tablist" className={`inline-flex rounded-full bg-surface-2 p-1 ${className}`}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`h-8 px-3 rounded-full text-sm font-medium transition-colors ${o.value === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="status" className="fixed left-1/2 top-20 z-[60] -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg shadow-lg anim-fade-up">
      {message}
    </div>
  )
}
