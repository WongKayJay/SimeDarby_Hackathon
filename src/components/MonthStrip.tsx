import { Droplet, Recycle, Zap } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LOCALE, formatNumber, monthKey } from '../lib/dates'
import { useApp } from '../store'
import { cx, WarnDiamond } from './ui'

/**
 * The month as a signed road: day posts along it, the stretch travelled so far in sign green,
 * recycling drops and unusual-water days marked above it, and a red YOU tag the resident drives
 * along (drag, tap or arrow keys) to read any day's electricity, water and recycling.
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
  const lastRecorded = Math.max(0, ...data.elec.keys())
  const [sel, setSel] = useState(lastRecorded || todayN)
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  // Centre of a day's slot, as a fraction of the road.
  const at = (day: number) => (day - 0.5) / days
  const dayAt = (clientX: number) => {
    const r = track.current!.getBoundingClientRect()
    return Math.min(todayN, Math.max(1, Math.floor(((clientX - r.left) / r.width) * days) + 1))
  }

  const date = new Date(today.getFullYear(), today.getMonth(), sel)
  const dateLabel = date.toLocaleDateString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short' })
  const e = data.elec.get(sel)
  const w = data.water.get(sel)
  const kg = data.kg.get(sel)
  const none = t('home.noReading')
  const readings = [
    { icon: <Zap size={16} />, tone: 'text-power', text: e !== undefined ? `${formatNumber(e, lang, 1)} ${t('common.kwh')}` : none },
    { icon: <Droplet size={16} />, tone: 'text-water', text: w !== undefined ? `${formatNumber(w, lang)} ${t('common.litres')}` : none },
    { icon: <Recycle size={16} />, tone: 'text-leaf', text: kg ? `${formatNumber(kg, lang, 1)} ${t('common.kg')}` : '—' },
  ]

  return (
    <div>
      <div className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-2" aria-hidden>
        <p className="legend w-full font-display text-xl sm:w-auto">{sel === todayN ? t('home.today') : dateLabel}</p>
        {readings.map((r, i) => (
          <p key={i} className="flex items-center gap-1.5 font-semibold text-ink-2 num">
            <span className={r.tone}>{r.icon}</span>
            {r.text}
          </p>
        ))}
        {alertDays.has(sel) && (
          <Link to="/track/water" className="inline-flex items-center gap-2 rounded-md bg-alert-soft px-3 py-1 text-sm font-bold text-alert hover:underline">
            <WarnDiamond size="sm" /> {t('home.unusual')}
          </Link>
        )}
      </div>

      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={t('home.month')}
        aria-valuemin={1}
        aria-valuemax={todayN}
        aria-valuenow={sel}
        aria-valuetext={`${dateLabel}: ${readings.map((r) => r.text).join(', ')}`}
        className="relative mt-5 h-[4.5rem] cursor-ew-resize touch-pan-y select-none rounded-sm outline-offset-4"
        onKeyDown={(ev) => {
          const step = ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : 0
          const next = step ? sel + step : ev.key === 'Home' ? 1 : ev.key === 'End' ? todayN : undefined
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
        {/* Events above the road: recycling drops and unusual water days. */}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1
          const alert = alertDays.has(day)
          if (!alert && !data.kg.get(day)) return null
          return (
            <span key={day} aria-hidden className="absolute top-6 flex w-0 justify-center" style={{ left: `${at(day) * 100}%` }}>
              {alert ? <WarnDiamond size="sm" /> : <span className="size-2.5 shrink-0 rounded-full bg-leaf-fill" />}
            </span>
          )
        })}

        {/* The month's target as the exit sign at the end of the road. */}
        <span aria-hidden className="absolute right-0 top-[1.375rem] rounded-sm bg-sign px-1.5 py-0.5 text-[0.7rem] font-extrabold uppercase leading-tight text-on-sign no-wrap">
          {t('home.target')}
        </span>

        {/* The road, the stretch travelled so far, and its centre line. */}
        <span aria-hidden className="absolute inset-x-0 top-10 h-4 overflow-hidden rounded-[3px] bg-road">
          <span className="absolute inset-y-0 left-0 bg-sign" style={{ width: `${(todayN / days) * 100}%` }} />
          <span
            className="absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 opacity-70"
            style={{ background: 'repeating-linear-gradient(90deg, var(--color-on-sign) 0 8px, transparent 8px 16px)' }}
          />
        </span>

        {/* YOU marker: a full-width layer slid by the day's fraction, so only transform animates. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-full transition-transform duration-(--dur-micro) ease-out"
          style={{ transform: `translateX(${at(sel) * 100}%)` }}
        >
          <span className="absolute left-0 top-0 -translate-x-1/2 rounded-sm bg-brand px-1.5 py-0.5 text-[0.7rem] font-extrabold uppercase leading-tight text-on-brand no-wrap">
            {t('home.you')}
          </span>
          <span className="absolute left-0 top-5 h-11 w-[3px] -translate-x-1/2 rounded-[1px] bg-brand" />
        </span>
      </div>

      <div className="relative mt-1 h-5 text-xs font-semibold text-muted num" aria-hidden>
        {[1, 8, 15, 22, 29].filter((d) => d <= days).map((d) => (
          <span key={d} className={cx('absolute -translate-x-1/2', d === sel && 'text-ink')} style={{ left: `${at(d) * 100}%` }}>
            {d}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{t('home.scrub')}</p>
    </div>
  )
}
