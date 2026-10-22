import { Clock, QrCode } from 'lucide-react'
import { useState } from 'react'
import { MaterialIcon } from '../../components/MaterialIcon'
import { ScanSheet } from '../../components/ScanSheet'
import { Badge, Button, Card, EmptyState, Progress, SectionTitle } from '../../components/ui'
import { POINTS_PER_KG } from '../../config'
import { RECYCLING_TIPS } from '../../data/tips'
import { formatDate, formatNumber, monthKey } from '../../lib/dates'
import { useApp } from '../../store'
import type { Material } from '../../types'

export default function Recycling() {
  const { t, lang, L, state, summaries, today } = useApp()
  const r = summaries.recycling
  const [scanOpen, setScanOpen] = useState(false)
  const stationName = (id: string) => state.stations.find((s) => s.id === id)?.name ?? ''
  const maxKg = Math.max(...r.byMaterial.map(([, kg]) => kg), 1)
  const thisMonth = monthKey(today)

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-6">
      <div className="space-y-5">
        <Card>
          <p className="text-sm text-muted">{t('rec.thisMonth')}</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[2.5rem] font-semibold leading-none num">{formatNumber(r.verifiedKg, lang, 1)}</span>
            <span className="text-muted">{t('common.kg')}</span>
          </p>
          <Progress value={r.progress} tone="leaf" label={t('rec.thisMonth')} className="mt-4" />
          <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm text-muted num">
            <span>{t('rec.goal', { t: r.target })}</span>
            {r.pendingKg > 0 && <span>{t('rec.pendingNote', { kg: formatNumber(r.pendingKg, lang, 2) })}</span>}
          </div>
          <Button className="mt-5 w-full sm:w-auto" icon={<QrCode size={18} />} onClick={() => setScanOpen(true)}>
            {t('rec.scan')}
          </Button>
          <p className="mt-4 text-sm text-muted num">{t('rec.allTime', { kg: formatNumber(r.allTimeKg, lang, 1) })}</p>
        </Card>

        <Card>
          <SectionTitle>{t('rec.byMaterial')}</SectionTitle>
          {r.byMaterial.length === 0 ? (
            <EmptyState>{t('rec.empty')}</EmptyState>
          ) : (
            <ul className="space-y-3">
              {r.byMaterial.map(([m, kg]) => (
                <li key={m} className="grid grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                  <span className="truncate">{t(`material.${m}`)}</span>
                  <Progress value={kg / maxKg} tone="leaf" label={t(`material.${m}`)} />
                  <span className="w-16 text-right num">
                    {formatNumber(kg, lang, 1)} {t('common.kg')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <SectionTitle>{t('rec.pointsRule')}</SectionTitle>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {(Object.keys(POINTS_PER_KG) as Material[]).map((m) => (
              <div key={m} className="flex justify-between gap-2 border-b border-rule-2 py-1.5">
                <dt className="truncate text-muted">{t(`material.${m}`)}</dt>
                <dd className="m-0 font-medium num">{POINTS_PER_KG[m]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-ink-2">{L(RECYCLING_TIPS[2])}</p>
        </Card>
      </div>

      <Card>
        <SectionTitle>{t('rec.history')}</SectionTitle>
        <ul className="-mx-1 divide-y divide-rule-2">
          {state.deposits.slice(0, 25).map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-1 py-3">
              <MaterialIcon material={d.material} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 font-medium">
                  {t(`material.${d.material}`)}
                  {d.status === 'pending' ? (
                    <Badge tone="power">
                      <Clock size={12} /> {t('common.pending')}
                    </Badge>
                  ) : d.date.startsWith(thisMonth) ? (
                    <Badge tone="leaf">{t('common.verified')}</Badge>
                  ) : null}
                </p>
                <p className="truncate text-sm text-muted">
                  {formatDate(d.date, lang, true)} · {stationName(d.stationId)}
                </p>
              </div>
              <div className="text-right num">
                <p className="font-medium">
                  {formatNumber(d.weightKg, lang, 2)} {t('common.kg')}
                </p>
                <p className="text-sm text-leaf">
                  +{d.points} {t('common.pts')}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <ScanSheet open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  )
}
