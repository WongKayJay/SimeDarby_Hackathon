import { Award, TrendingDown, TrendingUp } from 'lucide-react'
import { TARGET_OPTIONS, UTILITY_POINTS } from '../config'
import { formatMonth, formatNumber } from '../lib/dates'
import type { UtilitySummary } from '../lib/calc'
import { useApp } from '../store'
import { BarChart } from './BarChart'
import { Badge, Card, cx, IconChip, Progress, SectionTitle, type Tone } from './ui'

interface Props {
  kind: 'electricity' | 'water'
  u: UtilitySummary
  tone: Tone
  unit: string
  digits: number
}

export function UtilityOverview({ u, tone, unit, digits }: Props) {
  const { t, lang } = useApp()
  const fmt = (v: number) => `${formatNumber(v, lang, digits)} ${unit}`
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
        <p className="mt-2 text-muted">{t('common.noData')}</p>
      ) : (
        <>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[2.5rem] font-semibold leading-none num">{formatNumber(u.projected, lang, digits)}</span>
            <span className="text-muted">{unit}</span>
          </p>
          {u.changeVsLast !== undefined && (
            <p className={cx('mt-2 flex items-center gap-1.5 text-sm font-medium', down ? 'text-leaf' : 'text-alert')}>
              {down ? <TrendingDown size={16} aria-hidden /> : <TrendingUp size={16} aria-hidden />}
              {t(down ? 'util.changeDown' : 'util.changeUp', { p: `${formatNumber(Math.abs(u.changeVsLast) * 100, lang)}%` })}
            </p>
          )}
        </>
      )}
      <Progress value={u.soFar / (u.target || 1)} tone={u.onTrack === false ? 'alert' : tone} label={t('util.projected')} className="mt-4" />
      <p className="mt-2 text-sm text-muted num">{t('util.soFar', { v: fmt(u.soFar), d: u.daysRecorded })}</p>
    </Card>
  )
}

export function UtilityTrend({ u, tone, unit, digits }: Props) {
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
        caption={t('util.trendNote')}
      />
    </Card>
  )
}

export function UtilityTarget({ kind, u, unit, digits }: Props) {
  const { t, lang, state, dispatch } = useApp()
  const pct = kind === 'electricity' ? state.settings.electricityTargetPct : state.settings.waterTargetPct
  const fmt = (v: number) => `${formatNumber(v, lang, digits)} ${unit}`
  const gap = u.projected !== undefined ? u.target - u.projected : undefined

  return (
    <Card>
      <SectionTitle>{t('util.targetTitle')}</SectionTitle>
      <p className="font-display text-2xl font-semibold num">{fmt(u.target)}</p>
      <p className="mt-1 text-sm text-muted num">{t('util.targetBody', { pct, avg: fmt(u.baseline) })}</p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-medium">{t('util.aimFor')}</legend>
        <div className="flex flex-wrap gap-2">
          {TARGET_OPTIONS.map((p) => (
            <button
              key={p}
              aria-pressed={p === pct}
              onClick={() => dispatch({ type: 'setTarget', kind, pct: p })}
              className={cx(
                'min-h-10 rounded-full border px-4 text-sm font-medium no-wrap transition-colors duration-(--dur-micro) ease-out',
                p === pct ? 'border-brand bg-brand-soft text-brand' : 'border-rule hover:bg-paper-3',
              )}
            >
              {t('util.below', { pct: p })}
            </button>
          ))}
        </div>
      </fieldset>

      {gap !== undefined && (
        <p className={cx('mt-4 text-sm font-medium num', gap >= 0 ? 'text-leaf' : 'text-alert')}>
          {gap >= 0 ? t('util.headroom', { v: fmt(gap) }) : t('util.over', { v: fmt(-gap) })}
        </p>
      )}
    </Card>
  )
}

export function UtilityPoints({ kind, u }: Props) {
  const { t, lang, state } = useApp()
  const earned = state.ledger.filter((l) => l.kind === kind)
  const last = earned[0]
  const lastSix = u.history.slice(-6).map((m) => m.month)
  const onTarget = earned.filter((l) => lastSix.includes(l.note)).length

  return (
    <Card>
      <div className="flex items-center gap-3">
        <IconChip tone="leaf">
          <Award size={20} />
        </IconChip>
        <h2 className="text-lg font-semibold">{t('util.pointsTitle')}</h2>
      </div>
      <p className="mt-3 text-sm text-ink-2">{t('util.pointsBody', { base: UTILITY_POINTS[kind].base })}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="leaf">{t('util.monthsOnTarget', { n: onTarget })}</Badge>
        {last && <Badge tone="brand">{t('util.lastEarned', { n: last.amount, month: formatMonth(last.note, lang, 'long') })}</Badge>}
      </div>
    </Card>
  )
}
