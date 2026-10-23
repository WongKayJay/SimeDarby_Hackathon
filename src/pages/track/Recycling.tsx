import { Clock, QrCode, X } from 'lucide-react'
import { useState } from 'react'
import { MaterialIcon } from '../../components/MaterialIcon'
import { ScanSheet } from '../../components/ScanSheet'
import { Badge, Button, Card, CountUp, cx, EmptyState, Progress, SectionTitle } from '../../components/ui'
import { POINTS_PER_KG } from '../../config'
import { formatDate, formatNumber } from '../../lib/dates'
import { useApp } from '../../store'
import type { Material } from '../../types'

export default function Recycling() {
  const { t, lang, state, summaries, today } = useApp()
  const r = summaries.recycling
  const [scanOpen, setScanOpen] = useState(false)
  const [only, setOnly] = useState<Material>()
  const deposits = state.deposits.filter((d) => !only || d.material === only).slice(0, 20)
  const pace = today.getDate() / new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const stationName = (id: string) => state.stations.find((s) => s.id === id)?.name ?? ''
  const maxKg = Math.max(...r.byMaterial.map(([, kg]) => kg), 1)

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10">
      <div className="flex flex-col gap-8">
        <Card>
          <p className="text-sm text-muted">{t('rec.thisMonth')}</p>
          <p className="mt-3 flex items-baseline gap-2">
            <CountUp value={r.verifiedKg} format={(v) => formatNumber(v, lang, 1)} className="font-display text-[2.75rem] font-semibold leading-none" />
            <span className="text-muted">{t('common.kg')}</span>
          </p>
          <Progress value={r.progress} pace={pace} tone="leaf" label={t('rec.thisMonth')} className="mt-6" />
          <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted num">
            <span>{t('rec.goal', { t: r.target })}</span>
            <span>{r.pendingKg > 0 ? t('rec.pendingNote', { kg: formatNumber(r.pendingKg, lang, 2) }) : t('rec.allTime', { kg: formatNumber(r.allTimeKg, lang, 1) })}</span>
          </div>
          <Button className="mt-8 w-full sm:w-auto" icon={<QrCode size={18} />} onClick={() => setScanOpen(true)}>
            {t('rec.scan')}
          </Button>
        </Card>

        <section>
          <SectionTitle>{t('rec.byMaterial')}</SectionTitle>
          {r.byMaterial.length === 0 ? (
            <EmptyState>{t('rec.empty')}</EmptyState>
          ) : (
            <>
              <p className="-mt-2 mb-4 text-sm text-muted">{t('rec.filter')}</p>
              <ul className="flex flex-col gap-1">
                {r.byMaterial.map(([m, kg]) => (
                  <li key={m}>
                    <button
                      aria-pressed={only === m}
                      onClick={() => setOnly(only === m ? undefined : m)}
                      className={cx(
                        'block w-full rounded-md px-3 py-3 text-left transition-colors duration-(--dur-micro) ease-out',
                        only === m ? 'bg-leaf-soft' : 'hover:bg-paper-3',
                      )}
                    >
                      <span className="mb-2 flex items-center gap-3 text-sm">
                        <MaterialIcon material={m} size="sm" />
                        <span className="flex-1 font-semibold">{t(`material.${m}`)}</span>
                        <span className="text-muted num">
                          {formatNumber(kg, lang, 1)} {t('common.kg')} · {POINTS_PER_KG[m]} {t('common.pts')}/{t('common.kg')}
                        </span>
                      </span>
                      <Progress value={kg / maxKg} tone="leaf" label={t(`material.${m}`)} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <Card>
        <SectionTitle
          action={
            only && (
              <button
                onClick={() => setOnly(undefined)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-leaf-soft px-3 text-sm font-semibold text-leaf hover:bg-paper-3"
              >
                {t('rec.showing', { m: t(`material.${only}`) })}
                <X size={14} aria-label={t('rec.clear')} />
              </button>
            )
          }
        >
          {t('rec.history')}
        </SectionTitle>
        <ul className="divide-y divide-rule-2">
          {deposits.map((d) => (
            <li key={d.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
              <MaterialIcon material={d.material} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                  {t(`material.${d.material}`)}
                  {d.status === 'pending' && (
                    <Badge tone="power">
                      <Clock size={12} aria-hidden /> {t('common.pending')}
                    </Badge>
                  )}
                </p>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {formatDate(d.date, lang)} · {stationName(d.stationId).split(' · ')[1] ?? stationName(d.stationId)}
                </p>
              </div>
              <div className="text-right num">
                <p className="font-semibold">
                  {formatNumber(d.weightKg, lang, 1)} {t('common.kg')}
                </p>
                <p className="mt-0.5 text-sm text-leaf">+{d.points}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <ScanSheet open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  )
}
