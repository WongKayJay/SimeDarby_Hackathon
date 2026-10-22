import { TrendingDown, TrendingUp } from 'lucide-react'
import { TARGET_OPTIONS, UTILITY_POINTS } from '../config'
import { formatMonth, formatNumber } from '../lib/dates'
import type { UtilitySummary } from '../lib/calc'
import { useApp } from '../store'
import { BarChart } from './BarChart'
import { Badge, Card, cx, Progress, SectionTitle, type Tone } from './ui'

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
            <span className="font-display text-[2.75rem] font-semibold leading-none num">{formatNumber(u.projected, lang, digits)}</span>
            <span className="text-muted">{unit}</span>
          </p>
          {u.changeVsLast !== undefined && (
            <p className={cx('mt-3 flex items-center gap-1.5 text-sm font-medium', down ? 'text-leaf' : 'text-alert')}>
              {down ? <TrendingDown size={16} aria-hidden /> : <TrendingUp size={16} aria-hidden />}
              {t(down ? 'util.changeDown' : 'util.changeUp', { p: `${formatNumber(Math.abs(u.changeVsLast) * 100, lang)}%` })}
            </p>
          )}
        </>
      )}
      <Progress value={u.soFar / (u.target || 1)} tone={u.onTrack === false ? 'alert' : tone} label={t('util.projected')} className="mt-6" />
      <p className="mt-3 text-sm text-muted num">{t('util.soFar', { v: `${formatNumber(u.soFar, lang, digits)} ${unit}` })}</p>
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
        caption={t('util.trend')}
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
      <p className="font-display text-[2rem] font-semibold leading-none num">{fmt(u.target)}</p>
      <p className="mt-3 text-sm text-muted num">{t('util.targetBody', { avg: fmt(u.baseline) })}</p>
      {gap !== undefined && (
        <p className={cx('mt-1 text-sm font-medium num', gap >= 0 ? 'text-leaf' : 'text-alert')}>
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
              'min-h-11 flex-1 rounded-full border text-sm font-medium no-wrap num transition-colors duration-(--dur-micro) ease-out sm:flex-none sm:px-5',
              p === pct ? 'border-brand bg-brand-soft text-brand' : 'border-rule hover:bg-paper-3',
            )}
          >
            {t('util.below', { pct: p })}
          </button>
        ))}
      </div>

      <div className="mt-8 border-t border-rule-2 pt-6">
        <p className="font-medium">{t('util.pointsTitle')}</p>
        <p className="mt-1 text-sm text-muted">{t('util.pointsBody', { base: UTILITY_POINTS[kind].base })}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="leaf">{t('util.monthsOnTarget', { n: onTarget })}</Badge>
          {earned[0] && <Badge tone="brand">{t('util.lastEarned', { n: earned[0].amount, month: formatMonth(earned[0].note, lang) })}</Badge>}
        </div>
      </div>
    </Card>
  )
}
