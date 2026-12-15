import { useEffect, useMemo, useRef, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { arcLanding, arcPoint, GROUND, H, makeTests, scoreTest, senseParDiff, splitTarget, W, type SenseTest } from './logic'

interface State {
  step: number
  answers: number[]
  /** Tests whose stimulus has been shown; refreshing can't replay them. */
  seen: number[]
}

const NAMES = { count: 'Count', angle: 'Angle', split: 'Split', arc: 'Arc', shade: 'Shade' }

function svgPoint(svg: SVGSVGElement, e: React.PointerEvent) {
  const r = svg.getBoundingClientRect()
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
}

export default function Sense({ seed, day, mode, stateKey, onFinish }: GameProps) {
  const tests = useMemo(() => makeTests(seed), [seed])
  const [state, setState] = useGameState<State>(stateKey, { step: 0, answers: [], seen: [] })
  const [review, setReview] = useState<number | null>(null)
  const done = state.answers.length >= tests.length
  const scores = state.answers.map((a, i) => scoreTest(tests[i], a))
  const avg = scores.length ? Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length) : 0

  const answer = (v: number) => {
    setState((s) => ({ ...s, answers: [...s.answers, v] }))
    setReview(state.answers.length)
  }
  const markSeen = (i: number) => setState((s) => (s.seen.includes(i) ? s : { ...s, seen: [...s.seen, i] }))

  useEffect(() => {
    if (!done) return
    const parDiff = senseParDiff(avg)
    const bars = scores.map((s, i) => `${NAMES[tests[i].kind].padEnd(6)} ${'▰'.repeat(Math.round(s.score / 20))}${'▱'.repeat(5 - Math.round(s.score / 20))} ${s.score}`).join('\n')
    onFinish({
      won: true,
      parDiff,
      points: avg,
      summary: `Average ${avg}/100 across five tests`,
      raw: avg,
      share: `${SITE_NAME} Sense ${mode === 'practice' ? '(practice)' : `#${day}`}\n${avg}/100 · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${bars}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const current = done ? null : tests[state.answers.length]
  const idx = state.answers.length

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <ol className="flex justify-center gap-2" aria-label="Progress">
        {tests.map((t, i) => (
          <li key={i} className={`flex flex-col items-center gap-1 text-[11px] ${i === idx ? 'text-ink' : 'text-ink-3'}`}>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold tabular ${i < scores.length ? 'bg-accent text-accent-ink' : i === idx ? 'ring-2 ring-accent' : 'bg-surface-2'}`}>
              {i < scores.length ? scores[i].score : i + 1}
            </span>
            {NAMES[t.kind]}
          </li>
        ))}
      </ol>

      {review != null && review < scores.length && !done && (
        <div className="card flex items-center justify-between gap-3 p-4 anim-fade-up">
          <div className="text-sm">
            <b>{NAMES[tests[review].kind]}: {scores[review].score}</b>
            <span className="text-ink-2"> · {scores[review].error}</span>
          </div>
          <Button size="sm" variant="primary" onClick={() => setReview(null)}>
            Next test →
          </Button>
        </div>
      )}

      {current && review == null && (
        <div key={idx} className="anim-fade-in">
          {current.kind === 'count' && <CountView t={current} seen={state.seen.includes(idx)} onSeen={() => markSeen(idx)} onAnswer={answer} />}
          {current.kind === 'angle' && <AngleView t={current} onAnswer={answer} />}
          {current.kind === 'split' && <SplitView t={current} onAnswer={answer} />}
          {current.kind === 'arc' && <ArcView t={current} seen={state.seen.includes(idx)} onSeen={() => markSeen(idx)} onAnswer={answer} />}
          {current.kind === 'shade' && <ShadeView t={current} seen={state.seen.includes(idx)} onSeen={() => markSeen(idx)} onAnswer={answer} />}
        </div>
      )}

      {done && (
        <div className="card p-5">
          <div className="text-center text-3xl font-bold tabular">{avg}</div>
          <div className="text-center text-xs text-ink-2">average score · par 70</div>
          <ul className="mt-4 space-y-2 text-sm">
            {scores.map((s, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-14 font-medium">{NAMES[tests[i].kind]}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full bg-accent" style={{ width: `${s.score}%` }} />
                </span>
                <b className="w-8 text-right tabular">{s.score}</b>
                <span className="hidden w-48 text-xs text-ink-3 sm:block">{s.error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function Stage({ children, onPointer, svgRef, cursor = 'crosshair' }: { children: React.ReactNode; onPointer?: (e: React.PointerEvent<SVGSVGElement>) => void; svgRef?: React.RefObject<SVGSVGElement | null>; cursor?: string }) {
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="w-full touch-none select-none rounded-xl border border-line bg-surface"
      style={{ cursor }}
      onPointerDown={onPointer}
      onPointerMove={(e) => e.buttons && onPointer?.(e)}
    >
      {children}
    </svg>
  )
}

function CountView({ t, seen, onSeen, onAnswer }: { t: Extract<SenseTest, { kind: 'count' }>; seen: boolean; onSeen: () => void; onAnswer: (n: number) => void }) {
  const [phase, setPhase] = useState<'ready' | 'show' | 'answer'>(seen ? 'answer' : 'ready')
  const [val, setVal] = useState('')
  useEffect(() => {
    if (phase !== 'show') return
    const tm = setTimeout(() => setPhase('answer'), 1500)
    return () => clearTimeout(tm)
  }, [phase])
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-ink-2">Dots will flash for 1.5 seconds. How many are there?</p>
      <Stage cursor="default">
        {phase === 'show' && t.dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="var(--ink)" />)}
        {phase === 'ready' && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fill="var(--ink-3)" fontSize="14">
            Press Show when ready
          </text>
        )}
      </Stage>
      {phase === 'ready' ? (
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            onSeen()
            setPhase('show')
          }}
        >
          Show dots
        </Button>
      ) : phase === 'answer' ? (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (Number(val) > 0) onAnswer(Math.round(Number(val)))
          }}
        >
          <input autoFocus inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, ''))} placeholder="How many?" aria-label="Number of dots" className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-lg tabular" />
          <Button variant="primary" size="lg" type="submit" disabled={!val}>
            Lock in
          </Button>
        </form>
      ) : null}
    </div>
  )
}

function AngleView({ t, onAnswer }: { t: Extract<SenseTest, { kind: 'angle' }>; onAnswer: (n: number) => void }) {
  const [a, setA] = useState(90)
  const ref = useRef<SVGSVGElement>(null)
  const cx = W / 2
  const cy = 220
  const L = 150
  const rad = (d: number) => (d * Math.PI) / 180
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-ink-2">
        Drag the arm to make an angle of <b className="text-ink">{t.target}°</b> with the dashed line.
      </p>
      <Stage
        svgRef={ref}
        onPointer={(e) => {
          const p = svgPoint(ref.current!, e)
          const deg = (Math.atan2(cy - p.y, p.x - cx) * 180) / Math.PI
          setA(Math.max(0, Math.min(180, deg < -90 ? 180 : deg < 0 ? 0 : deg)))
        }}
      >
        <line x1={cx} y1={cy} x2={cx + L} y2={cy} stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="6 6" />
        <line x1={cx} y1={cy} x2={cx + L * Math.cos(rad(a))} y2={cy - L * Math.sin(rad(a))} stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
        <circle cx={cx + L * Math.cos(rad(a))} cy={cy - L * Math.sin(rad(a))} r="10" fill="var(--accent)" />
        <circle cx={cx} cy={cy} r="5" fill="var(--ink)" />
      </Stage>
      <Button variant="primary" size="lg" onClick={() => onAnswer(Math.round(a))}>
        Lock in
      </Button>
    </div>
  )
}

function SplitView({ t, onAnswer }: { t: Extract<SenseTest, { kind: 'split' }>; onAnswer: (n: number) => void }) {
  const [x, setX] = useState<number | null>(null)
  const ref = useRef<SVGSVGElement>(null)
  const y = H / 2
  void splitTarget
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-ink-2">
        Tap the point{' '}
        <b className="text-ink">
          {t.num}/{t.den}
        </b>{' '}
        of the way along the line from the <b className="text-ink">{t.fromLeft ? 'left' : 'right'}</b> end.
      </p>
      <Stage svgRef={ref} onPointer={(e) => setX(Math.max(t.x0, Math.min(t.x1, svgPoint(ref.current!, e).x)))}>
        <line x1={t.x0} y1={y} x2={t.x1} y2={y} stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
        <line x1={t.x0} y1={y - 12} x2={t.x0} y2={y + 12} stroke="var(--ink)" strokeWidth="3" />
        <line x1={t.x1} y1={y - 12} x2={t.x1} y2={y + 12} stroke="var(--ink)" strokeWidth="3" />
        <circle cx={t.fromLeft ? t.x0 : t.x1} cy={y + 26} r="4" fill="var(--accent)" />
        {x != null && <line x1={x} y1={y - 22} x2={x} y2={y + 22} stroke="var(--accent)" strokeWidth="3" />}
      </Stage>
      <Button variant="primary" size="lg" disabled={x == null} onClick={() => x != null && onAnswer(x)}>
        Lock in
      </Button>
    </div>
  )
}

function ArcView({ t, seen, onSeen, onAnswer }: { t: Extract<SenseTest, { kind: 'arc' }>; seen: boolean; onSeen: () => void; onAnswer: (n: number) => void }) {
  const [phase, setPhase] = useState<'ready' | 'fly' | 'answer'>(seen ? 'answer' : 'ready')
  const [time, setTime] = useState(0)
  const [x, setX] = useState<number | null>(null)
  const ref = useRef<SVGSVGElement>(null)
  const landing = arcLanding(t)
  const totalT = (landing - t.x0) / t.vx
  const showT = totalT * t.showFrac
  useEffect(() => {
    if (phase !== 'fly') return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const tt = ((now - start) / 1000) * 30
      if (tt >= showT) {
        setTime(showT)
        setPhase('answer')
        return
      }
      setTime(tt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, showT])
  const pts: string[] = []
  for (let s = 0; s <= time; s += 0.5) {
    const p = arcPoint(t, s)
    pts.push(`${p.x},${p.y}`)
  }
  const ball = arcPoint(t, time)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-ink-2">Watch the ball's flight, then tap the ground where it will land.</p>
      <Stage
        svgRef={ref}
        onPointer={(e) => {
          if (phase === 'answer') setX(Math.max(0, Math.min(W, svgPoint(ref.current!, e).x)))
        }}
      >
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke="var(--ink-3)" strokeWidth="2" />
        {phase !== 'ready' && <polyline points={pts.join(' ')} fill="none" stroke="var(--ink-3)" strokeDasharray="3 5" strokeWidth="2" />}
        {phase === 'fly' && <circle cx={ball.x} cy={ball.y} r="7" fill="var(--accent)" />}
        {phase === 'answer' && !seen && null}
        {x != null && (
          <g>
            <line x1={x} y1={GROUND - 16} x2={x} y2={GROUND + 10} stroke="var(--accent)" strokeWidth="3" />
            <circle cx={x} cy={GROUND - 20} r="5" fill="var(--accent)" />
          </g>
        )}
      </Stage>
      {phase === 'ready' ? (
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            onSeen()
            setPhase('fly')
          }}
        >
          Launch
        </Button>
      ) : (
        <Button variant="primary" size="lg" disabled={x == null || phase !== 'answer'} onClick={() => x != null && onAnswer(x)}>
          Lock in
        </Button>
      )}
    </div>
  )
}

function ShadeView({ t, seen, onSeen, onAnswer }: { t: Extract<SenseTest, { kind: 'shade' }>; seen: boolean; onSeen: () => void; onAnswer: (n: number) => void }) {
  const [phase, setPhase] = useState<'ready' | 'show' | 'answer'>(seen ? 'answer' : 'ready')
  const [v, setV] = useState(50)
  useEffect(() => {
    if (phase !== 'show') return
    const tm = setTimeout(() => setPhase('answer'), 1500)
    return () => clearTimeout(tm)
  }, [phase])
  const col = (l: number) => `hsl(${t.hue} 55% ${l}%)`
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-ink-2">Memorise the colour (1.5 seconds), then recreate its lightness.</p>
      <div className="flex aspect-[10/7] w-full items-center justify-center rounded-xl border border-line bg-surface">
        {phase === 'show' && <div className="h-2/3 w-2/3 rounded-2xl" style={{ background: col(t.light) }} />}
        {phase === 'answer' && <div className="h-2/3 w-2/3 rounded-2xl" style={{ background: col(v) }} />}
        {phase === 'ready' && <span className="text-sm text-ink-3">Press Show when ready</span>}
      </div>
      {phase === 'ready' ? (
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            onSeen()
            setPhase('show')
          }}
        >
          Show colour
        </Button>
      ) : phase === 'answer' ? (
        <>
          <input type="range" min={5} max={95} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Lightness" className="w-full" />
          <Button variant="primary" size="lg" onClick={() => onAnswer(v)}>
            Lock in
          </Button>
        </>
      ) : null}
    </div>
  )
}
