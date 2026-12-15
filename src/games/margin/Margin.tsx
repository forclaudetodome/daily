import { useEffect, useMemo, useState } from 'react'
import { SITE_NAME } from '../../config'
import { Button } from '../../components/ui'
import { toast } from '../../components/toast'
import { diffFromPercent, formatDiff, parLabel } from '../../lib/par'
import { useGameState } from '../../lib/useGameState'
import type { GameProps } from '../types'
import { efficiency, makeMarket, optimalPrice, optimalProfit, sales, weekParams } from './logic'

const gbp = (x: number) => `£${x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function Margin({ seed, day, mode, stateKey, settings, onFinish }: GameProps) {
  const m = useMemo(() => makeMarket(seed), [seed])
  const [prices, setPrices] = useGameState<number[]>(stateKey, [])
  const [val, setVal] = useState('')
  const week = prices.length
  const done = week >= m.weeks
  const results = prices.map((p, w) => ({ p, ...sales(m, w, p) }))
  const total = results.reduce((s, r) => s + r.profit, 0)
  const eff = efficiency(m, prices)
  const shockActive = week >= m.shock.week
  const curCost = weekParams(m, Math.min(week, m.weeks - 1)).cost

  const submit = () => {
    const p = Math.round(Number(val) * 100) / 100
    if (!(p > 0) || p > m.maxPrice * 3) return toast(`Enter a price between £0.01 and ${gbp(m.maxPrice * 3)}`)
    setPrices((ps) => (ps.length >= m.weeks ? ps : [...ps, p]))
    setVal('')
  }

  useEffect(() => {
    if (!done) return
    const parDiff = diffFromPercent(eff, settings.parBands)
    const bars = results.map((r, w) => {
      const f = r.profit / Math.max(1, optimalProfit(m, w))
      return f >= 0.98 ? '🟩' : f >= 0.9 ? '🟨' : f >= 0.7 ? '🟧' : '🟥'
    })
    onFinish({
      won: eff >= settings.parBands[3],
      parDiff,
      points: Math.round(eff),
      summary: `${gbp(total)} profit · ${eff.toFixed(1)}% of the optimum`,
      raw: Math.round(eff * 10) / 10,
      share: `${SITE_NAME} Margin ${mode === 'practice' ? '(practice)' : `#${day}`}\n${eff.toFixed(1)}% efficiency · ${parLabel(parDiff).name} (${formatDiff(parDiff)})\n${bars.join('')}`,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  // Chart: price (x) vs units sold (y)
  const W = 320
  const H = 180
  const maxQ = Math.max(10, ...results.map((r) => r.qty), Math.round(m.a * (m.shock.kind === 'demand' ? Math.max(1, m.shock.factor) : 1)))
  const maxP = m.maxPrice
  const sx = (p: number) => 30 + (Math.min(p, maxP) / maxP) * (W - 40)
  const sy = (q: number) => H - 20 - (q / maxQ) * (H - 30)

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-4">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">This week's market</div>
          <h2 className="mt-1 text-xl font-semibold">{m.product}</h2>
          <p className="mt-1 text-sm text-ink-2">
            Unit cost <b className="text-ink">{gbp(curCost)}</b>. Demand falls in a straight line as price rises. Six weeks to make as much profit as you can.
          </p>
          {shockActive && <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-sm anim-fade-up">📰 From week {m.shock.week + 1}: {m.shock.headline}</p>}
        </div>

        {!done ? (
          <form
            className="card flex flex-col gap-3 p-5"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <label className="text-sm font-medium" htmlFor="price">
              Week {week + 1} of {m.weeks}: set your price
            </label>
            <div className="flex gap-2">
              <span className="flex h-12 items-center rounded-l-full border border-r-0 border-line bg-surface-2 px-4 text-ink-2">£</span>
              <input
                id="price"
                autoFocus
                inputMode="decimal"
                value={val}
                onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ''))}
                placeholder={curCost.toFixed(2)}
                className="-ml-2 h-12 min-w-0 flex-1 rounded-r-full border border-line bg-surface px-4 text-lg tabular"
              />
              <Button variant="primary" size="lg" type="submit" disabled={!val}>
                Sell
              </Button>
            </div>
          </form>
        ) : (
          <div className="card p-5 anim-fade-up">
            <div className="text-sm text-ink-2">Final efficiency</div>
            <div className="text-4xl font-bold tabular">{eff.toFixed(1)}%</div>
            <p className="mt-2 text-sm text-ink-2">
              The best prices were {Array.from({ length: m.weeks }, (_, w) => gbp(optimalPrice(m, w))).filter((v, i, a) => a.indexOf(v) === i).join(' then ')}. Hidden demand: Q = {Math.round(m.a)} − {m.b.toFixed(1)}P
              {m.shock.kind === 'demand' && `, then ×${m.shock.factor.toFixed(2)} after the shock`}.
            </p>
          </div>
        )}

        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm tabular">
            <thead className="text-left text-xs text-ink-2">
              <tr className="border-b border-line">
                <th className="p-3 font-medium">Week</th>
                <th className="p-3 font-medium">Price</th>
                <th className="p-3 font-medium">Sold</th>
                <th className="p-3 font-medium">Profit</th>
                {done && <th className="p-3 font-medium">Best possible</th>}
              </tr>
            </thead>
            <tbody>
              {results.map((r, w) => (
                <tr key={w} className="border-b border-line last:border-0">
                  <td className="p-3">{w + 1}</td>
                  <td className="p-3">{gbp(r.p)}</td>
                  <td className="p-3">{r.qty}</td>
                  <td className={`p-3 font-medium ${r.profit < 0 ? 'text-bad' : ''}`}>{gbp(r.profit)}</td>
                  {done && <td className="p-3 text-ink-2">{gbp(optimalProfit(m, w))}</td>}
                </tr>
              ))}
              {!results.length && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-ink-3">
                    No sales yet.
                  </td>
                </tr>
              )}
            </tbody>
            {results.length > 0 && (
              <tfoot>
                <tr className="border-t border-line font-semibold">
                  <td className="p-3" colSpan={3}>
                    Total
                  </td>
                  <td className="p-3">{gbp(total)}</td>
                  {done && <td />}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="card p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">Price vs units sold</div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full">
          <line x1={30} y1={H - 20} x2={W - 10} y2={H - 20} stroke="var(--line)" />
          <line x1={30} y1={10} x2={30} y2={H - 20} stroke="var(--line)" />
          <text x={W - 10} y={H - 4} textAnchor="end" fontSize="10" fill="var(--ink-3)">
            price →
          </text>
          <text x={4} y={14} fontSize="10" fill="var(--ink-3)">
            units
          </text>
          <line x1={sx(curCost)} y1={10} x2={sx(curCost)} y2={H - 20} stroke="var(--c-bad)" strokeDasharray="3 4" />
          <text x={sx(curCost) + 3} y={20} fontSize="9" fill="var(--c-bad)">
            cost
          </text>
          {done &&
            [0, m.weeks - 1].map((w) => {
              const { a, b } = weekParams(m, w)
              return <line key={w} x1={sx(0)} y1={sy(a)} x2={sx(Math.min(maxP, a / b))} y2={sy(Math.max(0, a - b * Math.min(maxP, a / b)))} stroke="var(--ink-3)" strokeDasharray={w ? '2 3' : undefined} />
            })}
          {results.map((r, w) => (
            <g key={w}>
              <circle cx={sx(r.p)} cy={sy(r.qty)} r="5" fill={w >= m.shock.week ? 'var(--c-present)' : 'var(--accent)'} />
              <text x={sx(r.p) + 7} y={sy(r.qty) + 3} fontSize="9" fill="var(--ink-2)">
                {w + 1}
              </text>
            </g>
          ))}
        </svg>
        <p className="mt-2 text-xs text-ink-3">Green: before the news. Amber: after. Two points from the same period pin down the demand line.</p>
      </div>
    </div>
  )
}
