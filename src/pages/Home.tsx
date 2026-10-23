import { ArrowRight, Droplet, House, MessagesSquare, QrCode, Recycle, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MonthStrip } from '../components/MonthStrip'
import { ScanSheet } from '../components/ScanSheet'
import { Badge, BrandLayers, Button, Card, CountUp, IconChip, pageStack, Progress, SectionTitle, type Tone } from '../components/ui'
import { areaInfo } from '../data/seed'
import { useCoachContext } from '../hooks'
import { homeInsight } from '../lib/coach'
import { formatNumber } from '../lib/dates'
import { useApp } from '../store'

function Target({
  to,
  tone,
  icon,
  label,
  value,
  goal,
  progress,
  pace,
  status,
}: {
  to: string
  tone: Tone
  icon: React.ReactNode
  label: string
  value: string
  goal: string
  progress: number
  pace: number
  status?: { tone: Tone; text: string }
}) {
  return (
    <Link to={to} className="group block py-6 md:px-6 md:py-0">
      <div className="flex h-10 items-center justify-between gap-3">
        <span className="flex items-center gap-3 font-medium">
          <IconChip tone={tone}>{icon}</IconChip>
          {label}
        </span>
        {status && <Badge tone={status.tone}>{status.text}</Badge>}
      </div>
      <p className="mt-5 flex items-baseline gap-1.5 num">
        <span className="font-display text-[1.75rem] font-semibold leading-none group-hover:text-brand">{value}</span>
        <span className="text-sm text-muted">{goal}</span>
      </p>
      <Progress value={progress} pace={pace} tone={status?.tone === 'alert' ? 'alert' : tone} label={label} className="mt-4" />
    </Link>
  )
}

export default function Home() {
  const { t, lang, L, state, summaries: s, today } = useApp()
  const coach = useCoachContext()
  const [scanOpen, setScanOpen] = useState(false)
  const hour = today.getHours()
  const greet = hour < 12 ? 'greet.morning' : hour < 18 ? 'greet.afternoon' : 'greet.evening'
  const e = s.electricity
  const w = s.water
  const insight = homeInsight(coach)
  const home = areaInfo(state.profile.area)
  const statusFor = (onTrack?: boolean) =>
    onTrack === undefined ? undefined : onTrack ? { tone: 'leaf' as const, text: t('common.onTrack') } : { tone: 'alert' as const, text: t('common.overTarget') }
  const myChallenges = state.challenges.filter((c) => c.joined).slice(0, 2)
  const next = [...state.rewards].sort((a, b) => a.cost - b.cost).find((r) => r.cost > s.balance)
  const monthPace = today.getDate() / e.daysTotal
  const utilPace = e.daysRecorded / e.daysTotal

  return (
    <div className={pageStack}>
      <header className="reveal">
        <h1 className="text-[1.875rem] font-semibold sm:text-[2.5rem]">{t(greet, { name: state.profile.name })}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
          <House size={18} className="shrink-0 text-brand" aria-hidden />
          <span>{t('home.welcomeHome', { area: state.profile.area })}</span>
          {home && <span className="text-muted">· {home.township}</span>}
        </p>
      </header>

      <Card className="reveal">
        <SectionTitle>{t('home.month')}</SectionTitle>
        <MonthStrip />
        <div className="mt-8 grid grid-cols-1 divide-y divide-rule-2 border-t border-rule-2 pt-8 md:grid-cols-3 md:divide-x md:divide-y-0 [&>*:first-child]:pt-0 md:[&>*:first-child]:pl-0 [&>*:last-child]:pb-0 md:[&>*:last-child]:pr-0">
          <Target
            to="/track/recycling"
            tone="leaf"
            icon={<Recycle size={20} />}
            label={t('track.recycling')}
            value={`${formatNumber(s.recycling.verifiedKg, lang, 1)}`}
            goal={t('common.ofGoal', { goal: `${formatNumber(s.recycling.target, lang)} ${t('common.kg')}` })}
            progress={s.recycling.progress}
            pace={monthPace}
          />
          <Target
            to="/track/electricity"
            tone="power"
            icon={<Zap size={20} />}
            label={t('track.electricity')}
            value={formatNumber(e.soFar, lang)}
            goal={t('common.ofGoal', { goal: `${formatNumber(e.target, lang)} ${t('common.kwh')}` })}
            progress={e.soFar / (e.target || 1)}
            pace={utilPace}
            status={statusFor(e.onTrack)}
          />
          <Target
            to="/track/water"
            tone="water"
            icon={<Droplet size={20} />}
            label={t('track.water')}
            value={formatNumber(w.soFar, lang, 1)}
            goal={t('common.ofGoal', { goal: `${formatNumber(w.target, lang, 1)} ${t('common.m3')}` })}
            progress={w.soFar / (w.target || 1)}
            pace={utilPace}
            status={s.alerts.length ? { tone: 'alert', text: t('water.alerts') } : statusFor(w.onTrack)}
          />
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted">
          <span aria-hidden className="h-3.5 w-0.5 rounded-full bg-ink-2" />
          {t('home.paceNote')}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-8">
        <section className="reveal relative flex flex-col overflow-hidden rounded-lg bg-hero p-6 text-on-hero shadow-lift sm:p-8">
          <BrandLayers />
          <p className="relative text-sm text-muted">{t('home.points')}</p>
          <CountUp
            value={s.balance}
            format={(v) => formatNumber(Math.round(v), lang)}
            className="relative mt-2 block font-display text-[3rem] font-semibold leading-none text-brand"
          />
          <p className="relative mt-3 text-sm text-muted num">{t('home.earnedThisMonth', { n: formatNumber(s.earnedThisMonth, lang) })}</p>
          {next && (
            <Link to="/rewards" className="group relative mt-6 block max-w-sm">
              <p className="text-sm text-ink-2 group-hover:text-brand num">
                {t('home.nextReward', { n: formatNumber(next.cost - s.balance, lang), title: L(next.title) })}
              </p>
              <Progress value={s.balance / next.cost} tone="brand" label={L(next.title)} className="mt-2" />
            </Link>
          )}
          {!next && (
            <Link to="/rewards" className="relative mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-brand hover:underline num">
              {t('home.readyCount', { n: state.rewards.length })} <ArrowRight size={16} aria-hidden />
            </Link>
          )}
          <div className="relative mt-8 lg:mt-auto lg:pt-8">
            <Button icon={<QrCode size={18} />} onClick={() => setScanOpen(true)}>
              {t('home.logDeposit')}
            </Button>
          </div>
        </section>

        <Card className="reveal flex flex-col">
          <div className="flex items-center gap-3">
            <IconChip tone={s.alerts.length ? 'alert' : 'brand'}>
              <MessagesSquare size={20} />
            </IconChip>
            <h2 className="text-base font-semibold text-muted">{t('home.coachTitle')}</h2>
          </div>
          <Link to={insight.to} className="mt-5 block font-display text-xl font-medium leading-snug hover:text-brand">
            {insight.text}
          </Link>
          <Link to="/coach" className="mt-6 inline-flex min-h-11 items-center gap-2 self-start font-medium text-brand hover:underline lg:mt-auto">
            {t('home.askCoach')} <ArrowRight size={18} aria-hidden />
          </Link>
        </Card>
      </div>

      <section className="reveal">
        <SectionTitle
          action={
            <Link to="/community" className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline">
              {t('home.seeAll')}
            </Link>
          }
        >
          {t('home.challenges')}
        </SectionTitle>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {myChallenges.map((c) => {
            const mine = c.areas.find((a) => a.area === state.profile.area)?.progress ?? 0
            const rank = [...c.areas].sort((a, b) => b.progress - a.progress).findIndex((a) => a.area === state.profile.area) + 1
            return (
              <li key={c.id}>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <span className="font-medium">{L(c.title)}</span>
                  <span className="flex items-baseline gap-2 text-sm text-muted num">
                    {rank > 0 && <Badge tone={rank === 1 ? 'leaf' : 'brand'}>{t('challenge.rank', { n: rank, total: c.areas.length })}</Badge>}
                    {Math.round(mine * 100)}%
                  </span>
                </div>
                <Progress value={mine} pace={monthPace} tone="sun" label={L(c.title)} />
              </li>
            )
          })}
        </ul>
      </section>

      <ScanSheet open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  )
}
