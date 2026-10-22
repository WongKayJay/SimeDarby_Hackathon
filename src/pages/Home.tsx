import { ChevronRight, Droplet, Megaphone, MessagesSquare, QrCode, Recycle, TriangleAlert, Wrench, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ScanSheet } from '../components/ScanSheet'
import { Badge, Button, Card, IconChip, Progress, SectionTitle, type Tone } from '../components/ui'
import { useCoachContext } from '../hooks'
import { topInsight } from '../lib/coach'
import { formatDate, formatNumber } from '../lib/dates'
import { useApp } from '../store'

function TargetRow({
  to,
  tone,
  icon,
  label,
  value,
  goal,
  progress,
  status,
}: {
  to: string
  tone: Tone
  icon: React.ReactNode
  label: string
  value: string
  goal: string
  progress: number
  status?: { tone: Tone; text: string }
}) {
  return (
    <Link to={to} className="group -mx-2 block rounded-md px-2 py-3 transition-colors duration-(--dur-micro) ease-out hover:bg-paper-3">
      <div className="flex items-center gap-3">
        <IconChip tone={tone}>{icon}</IconChip>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium">{label}</span>
            {status && <Badge tone={status.tone}>{status.text}</Badge>}
          </div>
          <div className="mt-0.5 text-sm text-muted num">
            <span className="font-semibold text-ink">{value}</span> {goal}
          </div>
        </div>
        <ChevronRight size={18} className="text-muted" aria-hidden />
      </div>
      <Progress value={progress} tone={status?.tone === 'alert' ? 'alert' : tone} label={label} className="ml-[3.25rem] mt-2.5" />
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
  const statusFor = (onTrack?: boolean) =>
    onTrack === undefined ? undefined : onTrack ? { tone: 'leaf' as const, text: t('common.onTrack') } : { tone: 'alert' as const, text: t('common.overTarget') }
  const myChallenges = state.challenges.filter((c) => c.joined).slice(0, 2)

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-6">
      <div className="reveal lg:col-span-2" style={{ ['--i' as string]: 0 }}>
        <h1 className="text-[1.75rem] font-semibold sm:text-[2.25rem]">{t(greet, { name: state.profile.name })}</h1>
        <p className="mt-1 text-muted">{t('home.subtitle')}</p>
      </div>

      {/* Points + quick actions */}
      <section className="reveal rounded-lg bg-hero p-5 text-on-hero shadow-lift sm:p-6" style={{ ['--i' as string]: 1 }}>
        <p className="text-sm opacity-85">{t('home.points')}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-[2.75rem] font-semibold leading-none num">{formatNumber(s.balance, lang)}</span>
          <span className="opacity-85">{t('common.pts')}</span>
        </p>
        <p className="mt-2 text-sm opacity-85 num">{t('home.earnedThisMonth', { n: formatNumber(s.earnedThisMonth, lang) })}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="secondary" className="border-transparent" icon={<QrCode size={18} />} onClick={() => setScanOpen(true)}>
            {t('home.logDeposit')}
          </Button>
          <Link
            to="/rewards"
            className="inline-flex min-h-11 items-center rounded-full px-4 font-medium no-wrap ring-1 ring-on-hero/40 hover:bg-on-hero/10"
          >
            {t('home.usePoints')}
          </Link>
        </div>
      </section>

      {/* Coach insight */}
      <Card className="reveal flex flex-col" as="section">
        <div className="flex items-center gap-3">
          <IconChip tone="brand">
            <MessagesSquare size={20} />
          </IconChip>
          <h2 className="text-lg font-semibold">{t('home.coachTitle')}</h2>
        </div>
        <p className="mt-3 text-ink-2">{topInsight(coach)}</p>
        <div className="mt-4 flex flex-wrap gap-2 pt-1 lg:mt-auto">
          <Link to="/coach" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-soft px-4 font-medium text-brand no-wrap hover:bg-paper-3">
            {t('home.askCoach')}
          </Link>
          {s.alerts.length > 0 && (
            <Link to="/track/water" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-medium text-alert no-wrap hover:bg-alert-soft">
              <TriangleAlert size={18} /> {t('water.alerts')}
            </Link>
          )}
        </div>
      </Card>

      {/* Monthly targets */}
      <Card className="reveal" as="section">
        <SectionTitle>{t('home.targets')}</SectionTitle>
        <div className="divide-y divide-rule-2">
          <TargetRow
            to="/track/recycling"
            tone="leaf"
            icon={<Recycle size={20} />}
            label={t('track.recycling')}
            value={`${formatNumber(s.recycling.verifiedKg, lang, 1)} ${t('common.kg')}`}
            goal={t('common.ofGoal', { goal: `${formatNumber(s.recycling.target, lang)} ${t('common.kg')}` })}
            progress={s.recycling.progress}
            status={s.recycling.progress >= 1 ? { tone: 'leaf', text: t('common.onTrack') } : undefined}
          />
          <TargetRow
            to="/track/electricity"
            tone="power"
            icon={<Zap size={20} />}
            label={t('track.electricity')}
            value={`${formatNumber(e.soFar, lang)} ${t('common.kwh')}`}
            goal={t('common.ofGoal', { goal: `${formatNumber(e.target, lang)} ${t('common.kwh')}` })}
            progress={(e.soFar || 0) / (e.target || 1)}
            status={statusFor(e.onTrack)}
          />
          <TargetRow
            to="/track/water"
            tone="water"
            icon={<Droplet size={20} />}
            label={t('track.water')}
            value={`${formatNumber(w.soFar, lang, 1)} ${t('common.m3')}`}
            goal={t('common.ofGoal', { goal: `${formatNumber(w.target, lang, 1)} ${t('common.m3')}` })}
            progress={(w.soFar || 0) / (w.target || 1)}
            status={s.alerts.length ? { tone: 'alert', text: t('water.alerts') } : statusFor(w.onTrack)}
          />
        </div>
      </Card>

      {/* Challenges */}
      <Card className="reveal" as="section">
        <SectionTitle
          action={
            <Link to="/community" className="text-sm font-medium text-brand hover:underline">
              {t('home.seeAll')}
            </Link>
          }
        >
          {t('home.challenges')}
        </SectionTitle>
        <ul className="space-y-4">
          {myChallenges.map((c) => {
            const mine = c.areas.find((a) => a.area === state.profile.area)
            return (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{L(c.title)}</span>
                  <span className="text-sm text-muted num">{Math.round((mine?.progress ?? 0) * 100)}%</span>
                </div>
                <p className="mb-2 text-sm text-muted">
                  {t('challenge.yourArea')}: {state.profile.area}
                </p>
                <Progress value={mine?.progress ?? 0} tone="brand" label={L(c.title)} />
              </li>
            )
          })}
        </ul>
      </Card>

      {/* Announcements + report */}
      <Card className="reveal lg:col-span-2" as="section">
        <SectionTitle
          action={
            <Link to="/services" className="text-sm font-medium text-brand hover:underline">
              {t('home.seeAll')}
            </Link>
          }
        >
          {t('home.announcements')}
        </SectionTitle>
        <ul className="grid gap-3 md:grid-cols-2">
          {state.announcements.slice(0, 2).map((a) => (
            <li key={a.id} className="flex gap-3 rounded-md bg-paper-3 p-3.5">
              <Megaphone size={18} className="mt-0.5 shrink-0 text-brand" aria-hidden />
              <div className="min-w-0">
                <p className="font-medium">{L(a.title)}</p>
                <p className="mt-0.5 text-sm text-muted">{formatDate(a.date, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link
          to="/services/new"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-rule px-4 font-medium no-wrap hover:bg-paper-3"
        >
          <Wrench size={18} /> {t('home.report')}
        </Link>
      </Card>

      <ScanSheet open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  )
}
