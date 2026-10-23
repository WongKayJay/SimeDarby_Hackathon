import { Building2, CalendarDays, Droplet, House, Plus, Recycle, ShieldCheck, Trophy, Zap } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, Card, cx, Field, IconChip, inputClass, PageHeader, Progress, Segmented, Sheet, type Tone } from '../components/ui'
import { areaInfo, AREAS } from '../data/seed'
import { formatDate, formatNumber, monthKey, uid } from '../lib/dates'
import { useApp } from '../store'
import type { Challenge, ChallengeMetric } from '../types'

type Tab = 'challenges' | 'groups'

const METRIC: Record<ChallengeMetric, { tone: Tone; icon: React.ReactNode }> = {
  recycling: { tone: 'leaf', icon: <Recycle size={20} /> },
  electricity: { tone: 'power', icon: <Zap size={20} /> },
  water: { tone: 'water', icon: <Droplet size={20} /> },
}

/** Small landed / high-rise marker so residents can see which kind of community each area is. */
function KindIcon({ area }: { area: string }) {
  const { t } = useApp()
  const kind = areaInfo(area)?.kind
  if (!kind) return null
  const label = t(`area.${kind}`)
  const Icon = kind === 'landed' ? House : Building2
  return <Icon size={14} className="shrink-0 text-muted" aria-label={label} role="img" />
}

function ChallengeCard({ c }: { c: Challenge }) {
  const { t, lang, L, state, dispatch, today } = useApp()
  const [showAll, setShowAll] = useState(false)
  const [open, setOpen] = useState<string>()
  const sorted = [...c.areas].sort((a, b) => b.progress - a.progress).map((a, i) => ({ ...a, rank: i + 1 }))
  const leader = sorted[0]
  const m = METRIC[c.metric]
  // Top three plus the resident's own area, so the card stays short until they ask for the full table.
  const shown = showAll ? sorted : sorted.filter((a) => a.rank <= 3 || a.area === state.profile.area)
  const daysTotal = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const pace = today.getDate() / daysTotal
  const daysLeft = daysTotal - today.getDate()
  const average = c.areas.length ? c.areas.reduce((s, a) => s + a.progress, 0) / c.areas.length : 0
  const pct = (v: number) => `${formatNumber(v * 100, lang)}%`

  return (
    <Card as="li" className="flex flex-col">
      <div className="flex items-start gap-4">
        <IconChip tone={m.tone}>{m.icon}</IconChip>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">{L(c.title)}</h3>
          <p className="mt-1 text-sm text-muted">{L(c.goalLabel)}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="sun">{t('challenge.daysLeft', { n: daysLeft })}</Badge>
        {c.createdByMe && <Badge>{t('challenge.byYou')}</Badge>}
        {c.areas.length > 0 && <Badge tone={m.tone}>{t('challenge.together', { p: pct(average) })}</Badge>}
      </div>

      <ol className="mt-6 space-y-2">
        {shown.map((a) => {
          const mine = a.area === state.profile.area
          const expanded = open === a.area
          const gap = leader ? leader.progress - a.progress : 0
          return (
            <li key={a.area}>
              <button
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? undefined : a.area)}
                className={cx(
                  '-mx-2 block w-[calc(100%+1rem)] rounded-md px-2 py-2.5 text-left transition-colors duration-(--dur-micro) ease-out',
                  expanded ? 'bg-paper-3' : 'hover:bg-paper-3',
                )}
              >
                <span className="mb-2 flex items-baseline justify-between gap-2 text-sm">
                  <span className={cx('flex min-w-0 items-center gap-1.5', mine && 'font-semibold')}>
                    <span className="w-4 shrink-0 text-muted num">{a.rank}</span>
                    <KindIcon area={a.area} />
                    <span className="truncate">{a.area}</span>
                    {mine && <Badge>{t('challenge.yourArea')}</Badge>}
                  </span>
                  <span className="shrink-0 text-muted num">{pct(a.progress)}</span>
                </span>
                <Progress value={a.progress} pace={pace} tone={mine ? 'brand' : m.tone} label={a.area} />
                {expanded && (
                  <span className="reveal mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
                    <span>{areaInfo(a.area)?.township}</span>
                    {a.households > 0 && <span className="num">{t('challenge.households', { n: a.households })}</span>}
                    <span className={cx('num', a.rank === 1 ? 'text-leaf' : 'text-muted')}>
                      {a.rank === 1 ? t('challenge.inFront') : t('challenge.behind', { p: pct(gap), area: leader.area })}
                    </span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
      {sorted.length > shown.length || showAll ? (
        <button onClick={() => setShowAll(!showAll)} className="mt-3 min-h-10 self-start text-sm font-semibold text-sign-strong hover:underline">
          {showAll ? t('challenge.showTop') : t('challenge.showAll', { n: sorted.length })}
        </button>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
        {leader && (
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Trophy size={16} className="text-power" aria-hidden /> {t('challenge.leading', { area: leader.area })}
          </p>
        )}
        <Button
          size="sm"
          variant={c.joined ? 'secondary' : 'primary'}
          aria-pressed={c.joined}
          onClick={() => dispatch({ type: 'toggleChallenge', id: c.id })}
        >
          {c.joined ? t('challenge.joined') : t('challenge.join')}
        </Button>
      </div>
    </Card>
  )
}

function CreateChallenge({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, state, dispatch, today } = useApp()
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [metric, setMetric] = useState<ChallengeMetric>('recycling')
  const [areas, setAreas] = useState<string[]>([state.profile.area])
  const [error, setError] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !goal.trim() || areas.length < 2) {
      setError(true)
      return
    }
    const text = (s: string) => ({ en: s, ms: s, zh: s })
    dispatch({
      type: 'createChallenge',
      challenge: {
        id: `ch-${uid()}`,
        title: text(name.trim()),
        goalLabel: text(goal.trim()),
        metric,
        month: monthKey(today),
        areas: areas.map((area) => ({ area, progress: 0, households: 0 })),
        joined: true,
        createdByMe: true,
      },
    })
    setName('')
    setGoal('')
    setError(false)
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('challenge.createTitle')}>
      <form onSubmit={submit} className="space-y-6" noValidate>
        <Field label={t('challenge.name')}>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('challenge.namePlaceholder')} />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t('challenge.metric')}</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(METRIC) as ChallengeMetric[]).map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={metric === m}
                onClick={() => setMetric(m)}
                className={cx(
                  'min-h-10 rounded-md border px-4 text-sm font-semibold no-wrap',
                  metric === m ? 'border-sign bg-leaf-soft text-sign-strong' : 'border-rule hover:bg-paper-3',
                )}
              >
                {t(`track.${m}`)}
              </button>
            ))}
          </div>
        </fieldset>
        <Field label={t('challenge.goal')}>
          <input className={inputClass} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={t('challenge.goalPlaceholder')} />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t('challenge.areas')}</legend>
          <div className="space-y-4">
            {[...new Set(AREAS.map((a) => a.township))].map((township) => (
              <div key={township}>
                <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">{township}</p>
                {AREAS.filter((a) => a.township === township).map((a) => (
                  <label key={a.name} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 hover:bg-paper-3">
                    <input
                      type="checkbox"
                      className="size-5 accent-(--color-sign)"
                      checked={areas.includes(a.name)}
                      onChange={(e) => setAreas((prev) => (e.target.checked ? [...prev, a.name] : prev.filter((x) => x !== a.name)))}
                    />
                    <span className="min-w-0 flex-1">{a.name}</span>
                    <span className="flex items-center gap-1.5 text-sm text-muted">
                      <KindIcon area={a.name} />
                      {t(`area.${a.kind}`)}
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </div>
        </fieldset>
        {error && (
          <p className="text-sm text-alert" role="alert">
            {t('challenge.required')}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit">{t('challenge.create')}</Button>
        </div>
      </form>
    </Sheet>
  )
}

export default function Community() {
  const { t, lang, L, state, dispatch } = useApp()
  const [tab, setTab] = useState<Tab>('challenges')
  const [creating, setCreating] = useState(false)

  return (
    <div>
      <PageHeader
        title={t('nav.community')}
        action={
          tab === 'challenges' && (
            <Button variant="secondary" icon={<Plus size={18} />} onClick={() => setCreating(true)}>
              {t('challenge.new')}
            </Button>
          )
        }
      />
      <Segmented<Tab>
        label={t('nav.community')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'challenges', label: t('community.challenges') },
          { value: 'groups', label: t('community.groups') },
        ]}
      />

      {tab === 'challenges' && (
        <>
          <p className="mb-6 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck size={16} className="shrink-0 text-sign" aria-hidden />
            {t('challenge.privacy')}
          </p>
          <ul className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
            {state.challenges.map((c) => (
              <ChallengeCard key={c.id} c={c} />
            ))}
          </ul>
        </>
      )}

      {tab === 'groups' && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {state.groups.map((g) => (
            <Card key={g.id} as="li" className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">{L(g.name)}</h3>
                {g.joined && <Badge tone="leaf">{t('group.joined')}</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted">{t('group.members', { n: g.members })}</p>
              <p className="mt-4 text-ink-2">{L(g.description)}</p>
              <p className="mt-4 flex items-start gap-2 text-sm text-muted">
                <CalendarDays size={16} className="mt-0.5 shrink-0" aria-hidden />
                {t('group.next', { date: formatDate(g.nextMeet.date, lang, true), place: g.nextMeet.place })}
              </p>
              <div className="mt-auto pt-6">
                <Button
                  size="sm"
                  variant={g.joined ? 'secondary' : 'primary'}
                  aria-pressed={g.joined}
                  onClick={() => dispatch({ type: 'toggleGroup', id: g.id })}
                >
                  {g.joined ? t('group.leave') : t('group.join')}
                </Button>
              </div>
            </Card>
          ))}
        </ul>
      )}

      <CreateChallenge open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}
