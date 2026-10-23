import { ArrowRight, ArrowUpRight, Droplet, MessagesSquare, QrCode, Recycle, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MonthStrip } from '../components/MonthStrip'
import { ScanSheet } from '../components/ScanSheet'
import { BrandPlate, Button, Card, CountUp, IconChip, Progress, SectionTitle, SignPanel, WarnDiamond, type Tone } from '../components/ui'
import { areaInfo } from '../data/seed'
import { useCoachContext } from '../hooks'
import { homeInsight } from '../lib/coach'
import { formatDate, formatNumber } from '../lib/dates'
import { useApp } from '../store'

/** One tracker as a direction sign: where it is now, and how far to the month's target. */
function DirectionSign({
  to,
  tone,
  icon,
  label,
  now,
  distance,
  warn,
}: {
  to: string
  tone: Tone
  icon: React.ReactNode
  label: string
  now: string
  distance: string
  warn?: string
}) {
  return (
    <Link to={to} className="group block rounded-lg">
      <SignPanel
        tone={tone}
        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-4 transition-[filter] duration-(--dur-micro) ease-out group-hover:brightness-95 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:px-5"
      >
        <span aria-hidden className="max-[22.5rem]:row-span-2 max-[22.5rem]:self-start">
          {icon}
        </span>
        <span className="min-w-0">
          <span className="legend block text-lg leading-tight">{label}</span>
          <span className="block text-sm opacity-90 no-wrap num">{now}</span>
        </span>
        <span className="col-start-3 row-start-1 text-right max-[22.5rem]:col-start-2 max-[22.5rem]:row-start-2 max-[22.5rem]:text-left">
          <span className="legend block text-base leading-tight no-wrap num sm:text-lg">{distance}</span>
          {warn && (
            <span className="mt-0.5 flex items-center justify-end gap-1.5 text-xs font-bold no-wrap max-[22.5rem]:justify-start">
              <WarnDiamond size="sm" /> {warn}
            </span>
          )}
        </span>
        <ArrowUpRight size={20} aria-hidden className="col-start-4 row-start-1 hidden shrink-0 sm:block" />
      </SignPanel>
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
  const r = s.recycling
  const leak = s.alerts[0]
  const insight = homeInsight(coach, { skipAlerts: true })
  const home = areaInfo(state.profile.area)
  const myChallenges = state.challenges.filter((c) => c.joined).slice(0, 3)
  const next = [...state.rewards].sort((a, b) => a.cost - b.cost).find((rw) => rw.cost > s.balance)
  const kwh = (v: number) => `${formatNumber(v, lang)} ${t('common.kwh')}`
  const m3 = (v: number) => `${formatNumber(v, lang, 1)} ${t('common.m3')}`
  const kgs = (v: number) => `${formatNumber(v, lang, 1)} ${t('common.kg')}`

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <SignPanel tone="leaf" className="reveal px-6 py-6 sm:px-8 sm:py-7">
        <h1 className="text-[2rem] leading-[1.05] sm:text-[2.75rem]">{state.profile.area}</h1>
        {home && <p className="mt-1 text-base opacity-85">{home.township}</p>}
        <p className="mt-4 text-lg font-semibold">{t(greet, { name: state.profile.name })}</p>
        <BrandPlate className="mt-5 rounded-sm bg-on-sign px-2 py-1 text-road" />
      </SignPanel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8">
        {/* The one reversed plate on this screen. */}
        <section className="reveal flex flex-col rounded-lg bg-hero p-6 text-on-hero lg:col-start-2 lg:row-start-1">
          <p className="text-sm font-semibold text-on-hero-2">{t('home.points')}</p>
          <CountUp
            value={s.balance}
            format={(v) => formatNumber(Math.round(v), lang)}
            className="legend mt-1 block font-display text-[3rem] leading-none"
          />
          <p className="mt-2 text-sm text-on-hero-2 num">{t('home.earnedThisMonth', { n: formatNumber(s.earnedThisMonth, lang) })}</p>
          {next ? (
            <Link to="/rewards" className="mt-5 block">
              <p className="text-sm font-semibold num">{t('home.nextReward', { n: formatNumber(next.cost - s.balance, lang), title: L(next.title) })}</p>
              <Progress value={s.balance / next.cost} tone="brand" label={L(next.title)} className="mt-2" />
            </Link>
          ) : (
            <Link to="/rewards" className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold underline-offset-4 hover:underline num">
              {t('home.readyCount', { n: state.rewards.length })} <ArrowRight size={16} aria-hidden />
            </Link>
          )}
          <Button className="mt-6 self-start" icon={<QrCode size={18} />} onClick={() => setScanOpen(true)}>
            {t('home.logDeposit')}
          </Button>
        </section>

        <Card className="reveal lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:self-start">
          <SectionTitle>{t('home.month')}</SectionTitle>
          <MonthStrip />
          <div className="mt-8 flex flex-col gap-3">
            <DirectionSign
              to="/track/electricity"
              tone="power"
              icon={<Zap size={24} />}
              label={t('track.electricity')}
              now={`${formatNumber(e.soFar, lang)} / ${kwh(e.target)}`}
              distance={t('home.left', { v: kwh(Math.max(0, e.target - e.soFar)) })}
              warn={e.onTrack === false ? t('home.overPace') : undefined}
            />
            <DirectionSign
              to="/track/water"
              tone="water"
              icon={<Droplet size={24} />}
              label={t('track.water')}
              now={`${formatNumber(w.soFar, lang, 1)} / ${m3(w.target)}`}
              distance={t('home.left', { v: m3(Math.max(0, w.target - w.soFar)) })}
              warn={s.alerts.length ? t('home.unusual') : w.onTrack === false ? t('home.overPace') : undefined}
            />
            <DirectionSign
              to="/track/recycling"
              tone="leaf"
              icon={<Recycle size={24} />}
              label={t('track.recycling')}
              now={`${formatNumber(r.verifiedKg, lang, 1)} / ${kgs(r.target)}`}
              distance={r.verifiedKg >= r.target ? t('home.goalMet') : t('home.toGo', { v: kgs(r.target - r.verifiedKg) })}
            />
            {leak && (
              <Link
                to="/track/water"
                className="flex items-center gap-4 rounded-lg border-2 border-alert-fill bg-alert-soft px-4 py-4 hover:underline sm:px-5"
              >
                <WarnDiamond className="m-1" />
                <span className="legend min-w-0 flex-1 text-ink">{t('insight.leak', { date: formatDate(leak.date, lang) })}</span>
                <ArrowRight size={20} aria-hidden className="shrink-0 text-ink" />
              </Link>
            )}
          </div>
        </Card>

        <Card className="reveal flex flex-col lg:col-start-2">
          <div className="flex items-start gap-4">
            <IconChip tone="leaf">
              <MessagesSquare size={20} aria-label={t('home.coachTitle')} role="img" />
            </IconChip>
            <Link to={insight.to} className="legend block font-display text-xl leading-snug hover:underline">
              {insight.text}
            </Link>
          </div>
          <Link to="/coach" className="mt-5 inline-flex min-h-11 items-center gap-2 self-start font-bold text-sign-strong hover:underline">
            {t('home.askCoach')} <ArrowRight size={18} aria-hidden />
          </Link>
        </Card>

        {/* Joined challenges as an exit list: each row is a destination with its standing. */}
        <SignPanel tone="leaf" className="reveal p-5 lg:col-start-2">
          <div className="flex items-center justify-between gap-3 px-1">
            <h2 className="text-lg">{t('home.challenges')}</h2>
            <Link to="/community" className="inline-flex min-h-11 items-center text-sm font-bold underline-offset-4 hover:underline">
              {t('home.seeAll')}
            </Link>
          </div>
          <ul className="mt-2 divide-y divide-on-sign/25">
            {myChallenges.map((c) => {
              const mine = c.areas.find((a) => a.area === state.profile.area)?.progress ?? 0
              const rank = [...c.areas].sort((a, b) => b.progress - a.progress).findIndex((a) => a.area === state.profile.area) + 1
              return (
                <li key={c.id}>
                  <Link to="/community" className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 px-1 py-2.5 hover:underline">
                    <span className="legend w-full">{L(c.title)}</span>
                    {rank > 0 && (
                      <span className="rounded-sm bg-paper-2 px-1.5 text-xs font-extrabold text-ink num">
                        {t('challenge.rank', { n: rank, total: c.areas.length })}
                      </span>
                    )}
                    <span className="font-bold num">{Math.round(mine * 100)}%</span>
                    <ArrowUpRight size={18} aria-hidden className="ml-auto" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </SignPanel>
      </div>

      <ScanSheet open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  )
}
