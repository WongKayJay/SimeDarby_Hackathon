import { TrendingDown, TrendingUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { TARGET_OPTIONS, UTILITY_POINTS } from '../config'
import { LOCALE, formatMonth, formatNumber, formatRM } from '../lib/dates'
import { electricityBill, utilityPoints, type UtilitySummary } from '../lib/calc'
import { useApp } from '../store'
import type { DailyReading } from '../types'
import { BarChart, type Bar } from './BarChart'
import { Badge, Card, CountUp, cx, Progress, SectionTitle, type Tone } from './ui'

interface Props {
  kind: 'electricity' | 'water'
  u: UtilitySummary
  tone: Tone
  unit: string
  digits: number
}

/** Big number for the month, with its trend and how much is used so far. */
export function UtilityOverview({ u, tone, unit, digits }: Props) {
  const { t, lang } = useApp()
  const down = (u.changeVsLast ?? 0) <= 0

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{t('util.projected')}</p>
        {u.onTrack !== undefined && (
          <Badge tone={u.onTrack ? 'leaf' : 'alert'}>{u.onTrack ? t('common.onTrack') : t('common.overTarget')}</Badge>
        )}
      </div>
      {u.projected === undefined ? (
        <p className="mt-3 text-muted">{t('common.noData')}</p>
      ) : (
        <>
          <p className="mt-3 flex items-baseline gap-2">
            <CountUp
              value={u.projected}
              format={(v) => formatNumber(v, lang, digits)}
              className="font-display text-[2.75rem] font-semibold leading-none"
            />
            <span className="text-muted">{unit}</span>
          </p>
          {u.changeVsLast !== undefined && (
            <p className={cx('mt-3 flex items-center gap-1.5 text-sm font-semibold', down ? 'text-leaf' : 'text-alert')}>
              {down ? <TrendingDown size={16} aria-hidden /> : <TrendingUp size={16} aria-hidden />}
              {t(down ? 'util.changeDown' : 'util.changeUp', { p: `${formatNumber(Math.abs(u.changeVsLast) * 100, lang)}%` })}
            </p>
          )}
        </>
      )}
      <Progress
        value={u.soFar / (u.target || 1)}
        pace={u.daysRecorded / u.daysTotal}
        tone={u.onTrack === false ? 'alert' : tone}
        label={t('util.projected')}
        className="mt-6"
      />
      <p className="mt-3 text-sm text-muted num">{t('util.soFar', { v: `${formatNumber(u.soFar, lang, digits)} ${unit}` })}</p>
    </Card>
  )
}

export function UtilityTrend({ u, tone, unit, digits, detail }: Props & { detail?: (bar: Bar) => ReactNode }) {
  const { t, lang } = useApp()
  const bars = [
    ...u.history.slice(-11).map((m) => ({ key: m.month, label: formatMonth(m.month, lang), value: m.value })),
    ...(u.projected !== undefined ? [{ key: u.currentMonth, label: formatMonth(u.currentMonth, lang), value: u.projected, current: true }] : []),
  ]
  return (
    <Card>
      <SectionTitle>{t('util.trend')}</SectionTitle>
      <BarChart
        bars={bars}
        target={u.target}
        targetLabel={t('common.target')}
        tone={tone}
        format={(v) => `${formatNumber(v, lang, digits)} ${unit}`}
        caption={t('util.trend')}
        detail={detail}
      />
    </Card>
  )
}

/** Personalised target with a reduction picker; also shows points earned for hitting it. */
export function UtilityTarget({ kind, u, unit, digits }: Props) {
  const { t, lang, state, dispatch } = useApp()
  const pct = kind === 'electricity' ? state.settings.electricityTargetPct : state.settings.waterTargetPct
  const fmt = (v: number) => `${formatNumber(v, lang, digits)} ${unit}`
  const gap = u.projected !== undefined ? u.target - u.projected : undefined
  const earned = state.ledger.filter((l) => l.kind === kind)
  const lastSix = u.history.slice(-6).map((m) => m.month)
  const onTarget = earned.filter((l) => lastSix.includes(l.note)).length

  return (
    <Card>
      <SectionTitle>{t('util.targetTitle')}</SectionTitle>
      <CountUp value={u.target} format={fmt} className="block font-display text-[2rem] font-semibold leading-none" />
      <p className="mt-3 text-sm text-muted num">{t('util.targetBody', { avg: fmt(u.baseline) })}</p>
      {gap !== undefined && (
        <p className={cx('mt-1 text-sm font-semibold num', gap >= 0 ? 'text-leaf' : 'text-alert')}>
          {gap >= 0 ? t('util.headroom', { v: fmt(gap) }) : t('util.over', { v: fmt(-gap) })}
        </p>
      )}

      <div role="group" aria-label={t('util.aimFor')} className="mt-6 flex gap-2">
        {TARGET_OPTIONS.map((p) => (
          <button
            key={p}
            aria-pressed={p === pct}
            onClick={() => dispatch({ type: 'setTarget', kind, pct: p })}
            className={cx(
              'min-h-11 flex-1 rounded-md border text-sm font-semibold no-wrap num transition-colors duration-(--dur-micro) ease-out sm:flex-none sm:px-5',
              p === pct ? 'border-sign bg-leaf-soft text-sign-strong' : 'border-rule hover:bg-paper-3',
            )}
          >
            {t('util.below', { pct: p })}
          </button>
        ))}
      </div>

      <div className="mt-8 border-t border-rule-2 pt-6">
        <p className="font-semibold">{t('util.pointsTitle')}</p>
        <p className="mt-1 text-sm text-muted">{t('util.pointsBody', { base: UTILITY_POINTS[kind].base })}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="leaf">{t('util.monthsOnTarget', { n: onTarget })}</Badge>
          {earned[0] && <Badge tone="leaf">{t('util.lastEarned', { n: earned[0].amount, month: formatMonth(earned[0].note, lang) })}</Badge>}
        </div>
      </div>
    </Card>
  )
}

/** This month's daily readings against the daily share of the target; unusual days show in amber. */
export function UtilityDaily({
  u,
  daily,
  tone,
  unit,
  digits,
  dailyTarget,
  alertDays = [],
}: {
  u: UtilitySummary
  daily: DailyReading[]
  tone: Tone
  unit: string
  digits: number
  dailyTarget: number
  alertDays?: string[]
}) {
  const { t, lang } = useApp()
  const bars: Bar[] = daily
    .filter((d) => d.date.startsWith(u.currentMonth))
    .map((d) => {
      const [y, m, day] = d.date.split('-').map(Number)
      return {
        key: d.date,
        label: String(day),
        title: new Date(y, m - 1, day).toLocaleDateString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short' }),
        value: d.value,
        alert: alertDays.includes(d.date),
      }
    })
  if (!bars.length) return null
  return (
    <Card>
      <SectionTitle>{t('util.daily')}</SectionTitle>
      <BarChart
        bars={bars}
        target={dailyTarget}
        targetLabel={t('util.dailyTarget')}
        tone={tone}
        format={(v) => `${formatNumber(v, lang, digits)} ${unit}`}
        caption={t('util.daily')}
        labelStep={7}
      />
    </Card>
  )
}

/**
 * "What if you used less?" — a slider that projects this month at a lower level and shows what it
 * would mean: the bill (electricity), litres per person (water), and points for a verified month.
 */
export function WhatIf({ kind, u, unit, digits, household }: Props & { household: number }) {
  const { t, lang } = useApp()
  const [cut, setCut] = useState(10)
  const base = u.projected ?? u.baseline
  const next = base * (1 - cut / 100)
  const pts = utilityPoints(kind, next, u.target)
  const onTarget = next <= u.target
  const fmt = (v: number) => `${formatNumber(v, lang, digits)} ${unit}`
  const days = u.daysTotal || 30
  const id = `whatif-${kind}`

  const outcomes: { label: string; value: number; format: (v: number) => string; note?: string; tone?: string }[] = [
    { label: t('whatif.usage'), value: next, format: fmt, note: onTarget ? t('common.onTrack') : t('common.overTarget'), tone: onTarget ? 'text-leaf' : 'text-alert' },
  ]
  if (kind === 'electricity') {
    const save = electricityBill(base) - electricityBill(next)
    outcomes.push({
      label: t('whatif.save'),
      value: save,
      format: (v) => formatRM(v, lang),
      note: t('whatif.saveYear', { rm: formatRM(save * 12, lang) }),
    })
  } else {
    const perPerson = (next * 1000) / days / Math.max(1, household)
    outcomes.push({
      label: t('whatif.perPersonLabel'),
      value: perPerson,
      format: (v) => `${formatNumber(v, lang)} ${t('common.litres')}`,
      note: t('whatif.span'),
      tone: perPerson <= 160 ? 'text-leaf' : 'text-muted',
    })
  }
  outcomes.push({
    label: t('whatif.points'),
    value: pts,
    format: (v) => (pts ? `+${formatNumber(Math.round(v), lang)}` : '0'),
    note: pts ? undefined : t('whatif.noPoints'),
  })

  return (
    <Card>
      <SectionTitle>{t('whatif.title')}</SectionTitle>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3">
        <span className="text-ink-2">{t('whatif.cut', { p: cut })}</span>
        <span className="text-sm text-muted num">{t('whatif.now', { v: fmt(base) })}</span>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={30}
        step={5}
        value={cut}
        onChange={(e) => setCut(Number(e.target.value))}
        aria-valuetext={t('whatif.cut', { p: cut })}
        className="mt-3 h-11 w-full cursor-pointer"
      />
      <div className="flex justify-between text-xs text-muted num" aria-hidden>
        {[0, 10, 20, 30].map((p) => (
          <span key={p}>{p}%</span>
        ))}
      </div>
      <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-5 border-t border-rule-2 pt-6">
        {outcomes.map((o) => (
          <div key={o.label}>
            <dt className="text-sm text-muted">{o.label}</dt>
            <dd className="mt-1">
              <CountUp value={o.value} format={o.format} className="font-display text-xl font-semibold" />
              {o.note && <span className={cx('mt-0.5 block text-sm', o.tone ?? 'text-muted')}>{o.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
