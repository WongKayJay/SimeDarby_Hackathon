import { Check, Megaphone, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Card, cx, EmptyState, PageHeader, Segmented, type Tone } from '../components/ui'
import { formatDate } from '../lib/dates'
import { useApp } from '../store'
import type { Announcement, RequestStatus, ServiceRequest } from '../types'

type Tab = 'requests' | 'announcements'
const STEPS: RequestStatus[] = ['submitted', 'assigned', 'in_progress', 'resolved']
const STATUS_TONE: Record<RequestStatus, Tone> = { submitted: 'brand', assigned: 'brand', in_progress: 'power', resolved: 'leaf' }
const TAG_TONE: Record<Announcement['tag'], Tone> = { service: 'brand', event: 'leaf', water: 'water', power: 'power' }

function RequestCard({ r }: { r: ServiceRequest }) {
  const { t, lang } = useApp()
  const reached = STEPS.indexOf(r.status)
  const when = (s: RequestStatus) => r.history.find((h) => h.status === s)?.at

  return (
    <Card as="li">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{t(`req.cat.${r.category}`)}</h3>
          <p className="text-sm text-muted">
            {r.ref} · {r.location}
          </p>
        </div>
        <Badge tone={STATUS_TONE[r.status]}>{t(`req.status.${r.status}`)}</Badge>
      </div>
      <p className="mt-4 text-ink-2">{r.description}</p>
      {r.photo && <img src={r.photo} alt="" className="mt-4 max-h-48 rounded-md object-cover" />}

      <ol className="mt-6 grid grid-cols-4 gap-1.5" aria-label={t(`req.status.${r.status}`)}>
        {STEPS.map((s, i) => {
          const done = i <= reached
          const at = when(s)
          return (
            <li key={s} className="min-w-0">
              <div className={cx('h-1.5 rounded-[2px]', done ? 'bg-leaf-fill' : 'bg-paper-3')} />
              <p className={cx('mt-1.5 flex items-start gap-1 text-xs leading-tight', done ? 'font-semibold text-ink' : 'text-muted')}>
                {done && <Check size={12} className="mt-px shrink-0 text-leaf max-sm:hidden" aria-hidden />}
                <span className="min-w-0 break-words">{t(`req.status.${s}`)}</span>
              </p>
              {at && <p className="truncate text-xs text-muted">{formatDate(at, lang)}</p>}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

export default function Services() {
  const { t, lang, L, state } = useApp()
  const [tab, setTab] = useState<Tab>('requests')

  return (
    <div>
      <PageHeader
        title={t('nav.services')}
        action={
          <Link
            to="/services/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 font-semibold text-on-brand no-wrap hover:bg-brand-strong"
          >
            <Plus size={18} /> {t('services.new')}
          </Link>
        }
      />
      <Segmented<Tab>
        label={t('nav.services')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'requests', label: t('services.requests') },
          { value: 'announcements', label: t('services.announcements') },
        ]}
      />

      {tab === 'requests' &&
        (state.requests.length === 0 ? (
          <EmptyState>{t('services.empty')}</EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            {state.requests.map((r) => (
              <RequestCard key={r.id} r={r} />
            ))}
          </ul>
        ))}

      {tab === 'announcements' && (
        <ul className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {state.announcements.map((a) => (
            <Card key={a.id} as="li">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={TAG_TONE[a.tag]}>
                  <Megaphone size={12} aria-hidden /> {t(`tag.${a.tag}`)}
                </Badge>
                <span className="text-sm text-muted">{formatDate(a.date, lang)}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{L(a.title)}</h3>
              <p className="mt-2 text-ink-2">{L(a.body)}</p>
            </Card>
          ))}
        </ul>
      )}
    </div>
  )
}
