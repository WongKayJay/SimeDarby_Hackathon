import { Droplet, Recycle, TriangleAlert, Zap } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LOCALE, formatNumber, monthKey } from '../lib/dates'
import { useApp } from '../store'
import { cx } from './ui'

/**
 * The month at a glance: one row of daily bars per utility plus a row of recycling drops.
 * Drag across it (or use the arrow keys) to scrub to any day; the readout above shows that day.
 * Bars above the day's share of the target are drawn solid; an unusual water day is drawn amber.
 */
export function MonthStrip() {
  const { t, lang, state, summaries: s, today } = useApp()
  const key = monthKey(today)
  const days = s.electricity.daysTotal
  const todayN = today.getDate()

  const data = useMemo(() => {
    const byDay = (list: { date: string; value: number }[]) =>
      new Map(list.filter((d) => d.date.startsWith(key)).map((d) => [Number(d.date.slice(8, 10)), d.value]))
    const kg = new Map<number, number>()
    for (const d of state.deposits) {
      const at = new Date(d.date)
      if (monthKey(at) === key) kg.set(at.getDate(), (kg.get(at.getDate()) ?? 0) + d.weightKg)
    }
    return { elec: byDay(state.electricity.daily), water: byDay(state.water.daily), kg }
  }, [state.deposits, state.electricity.daily, state.water.daily, key])

  const alertDays = new Set(s.alerts.map((a) => Number(a.date.slice(8, 10))))
  const elecTarget = s.electricity.target / days
  const waterTarget = (s.water.target * 1000) / days
  const lastRecorded = Math.max(0, ...data.elec.keys())
  const [sel, setSel] = useState(lastRecorded || todayN)
  const area = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const dayAt = (clientX: number) => {
    const r = area.current!.getBoundingClientRect()
    return Math.min(todayN, Math.max(1, Math.floor(((clientX - r.left) / r.width) * days) + 1))
  }

  const date = new Date(today.getFullYear(), today.getMonth(), sel)
  const dateLabel = date.toLocaleDateString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short' })
  const e = data.elec.get(sel)
  const w = data.water.get(sel)
  const kg = data.kg.get(sel)
  const unusual = alertDays.has(sel)
  const none = t('home.noReading')

  const readings = [
    { icon: <Zap size={16} />, tone: 'text-power', text: e !== undefined ? `${formatNumber(e, lang, 1)} ${t('common.kwh')}` : none },
    { icon: <Droplet size={16} />, tone: 'text-water', text: w !== undefined ? `${formatNumber(w, lang)} ${t('common.litres')}` : none },
    { icon: <Recycle size={16} />, tone: 'text-leaf', text: kg ? `${formatNumber(kg, lang, 1)} ${t('common.kg')}` : '—' },
  ]
  const valueText = `${dateLabel}: ${readings.map((r) => r.text).join(', ')}`

  const rows = [
    { id: 'elec', icon: <Zap size={18} />, chip: 'text-power', values: data.elec, target: elecTarget, soft: 'bg-power-fill/45', solid: 'bg-power-fill' },
    { id: 'water', icon: <Droplet size={18} />, chip: 'text-water', values: data.water, target: waterTarget, soft: 'bg-water-fill/45', solid: 'bg-water-fill' },
  ]

  return (
    <div>
      <div className="flex min-h-14 flex-wrap items-baseline gap-x-6 gap-y-2" aria-hidden>
        <p className="w-full font-display text-xl font-semibold sm:w-auto">{sel === todayN ? t('home.today') : dateLabel}</p>
        {readings.map((r, i) => (
          <p key={i} className="flex items-center gap-1.5 text-ink-2 num">
            <span className={r.tone}>{r.icon}</span>
            {r.text}
          </p>
        ))}
        {unusual && (
          <Link
            to="/track/water"
            className="inline-flex items-center gap-1.5 rounded-full bg-alert-soft px-3 py-1 text-sm font-medium text-alert hover:underline"
          >
            <TriangleAlert size={14} aria-hidden /> {t('home.unusual')}
          </Link>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <div className="flex w-5 shrink-0 flex-col gap-3 pb-7" aria-hidden>
          {rows.map((r) => (
            <span key={r.id} className={cx('flex h-14 items-end pb-1', r.chip)}>
              {r.icon}
            </span>
          ))}
          <span className="flex h-6 items-center text-leaf">
            <Recycle size={18} />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div
            ref={area}
            role="slider"
            tabIndex={0}
            aria-label={t('home.month')}
            aria-valuemin={1}
            aria-valuemax={todayN}
            aria-valuenow={sel}
            aria-valuetext={valueText}
            className="relative flex cursor-ew-resize touch-pan-y select-none flex-col gap-3 rounded-sm outline-offset-4"
            onKeyDown={(ev) => {
              const next =
                ev.key === 'ArrowLeft' || ev.key === 'ArrowDown'
                  ? sel - 1
                  : ev.key === 'ArrowRight' || ev.key === 'ArrowUp'
                    ? sel + 1
                    : ev.key === 'Home'
                      ? 1
                      : ev.key === 'End'
                        ? todayN
                        : undefined
              if (next === undefined) return
              ev.preventDefault()
              setSel(Math.min(todayN, Math.max(1, next)))
            }}
            onPointerDown={(ev) => {
              dragging.current = true
              ev.currentTarget.setPointerCapture(ev.pointerId)
              setSel(dayAt(ev.clientX))
            }}
            onPointerMove={(ev) => {
              if (dragging.current || ev.pointerType === 'mouse') setSel(dayAt(ev.clientX))
            }}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* The scrub column sits behind every row so one day reads as one vertical slice. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-y-1.5 left-0 rounded-sm bg-paper-3 transition-transform duration-(--dur-micro) ease-out"
              style={{ width: `${100 / days}%`, transform: `translateX(${(sel - 1) * 100}%)` }}
            />

            {rows.map((r) => {
              const max = Math.max(r.target, ...r.values.values()) * 1.1 || 1
              return (
                <div key={r.id} className="relative flex h-14 items-end gap-[2px]" aria-hidden>
                  <span
                    className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink-2/35"
                    style={{ bottom: `${(r.target / max) * 100}%` }}
                  />
                  {Array.from({ length: days }, (_, i) => {
                    const day = i + 1
                    const v = r.values.get(day)
                    if (v === undefined)
                      return <span key={day} className={cx('h-0.5 min-w-0 flex-1 rounded-full', day <= todayN ? 'bg-rule' : 'bg-rule-2')} />
                    const spike = r.id === 'water' && alertDays.has(day)
                    return (
                      <span key={day} className="relative flex h-full min-w-0 flex-1 items-end">
                        <span
                          className={cx(
                            'grow-bar w-full rounded-t-[3px]',
                            spike ? 'bg-alert' : v > r.target || day === sel ? r.solid : r.soft,
                          )}
                          style={{ height: `${(v / max) * 100}%`, ['--i' as string]: i }}
                        />
                      </span>
                    )
                  })}
                </div>
              )
            })}

            <div className="relative flex h-6 items-center gap-[2px]" aria-hidden>
              {Array.from({ length: days }, (_, i) => {
                const v = data.kg.get(i + 1)
                return (
                  <span key={i} className="flex min-w-0 flex-1 justify-center">
                    {v ? (
                      <span
                        className="shrink-0 rounded-full bg-leaf-fill"
                        style={{ width: `${5 + Math.min(v, 4) * 1.5}px`, height: `${5 + Math.min(v, 4) * 1.5}px` }}
                      />
                    ) : null}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="relative mt-2 h-5 text-xs text-muted num" aria-hidden>
            {[1, 8, 15, 22, 29].filter((d) => d <= days).map((d) => (
              <span key={d} className="absolute -translate-x-1/2" style={{ left: `${((d - 0.5) / days) * 100}%` }}>
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{t('home.scrub')}</p>
    </div>
  )
}
