import { Lightbulb } from 'lucide-react'
import { Card, cx, SectionTitle } from '../../components/ui'
import { UtilityOverview, UtilityPoints, UtilityTarget, UtilityTrend } from '../../components/Utility'
import { ELECTRICITY_TIPS } from '../../data/tips'
import { electricityBill } from '../../lib/calc'
import { formatRM } from '../../lib/dates'
import { useApp } from '../../store'

export default function Electricity() {
  const { t, lang, L, summaries } = useApp()
  const u = summaries.electricity
  const props = { kind: 'electricity' as const, u, tone: 'power' as const, unit: t('common.kwh'), digits: 0 }
  const bill = u.projected !== undefined ? electricityBill(u.projected) : undefined
  const saving = bill !== undefined ? electricityBill(u.baseline) - bill : undefined

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
      <UtilityOverview {...props} />

      <Card>
        <SectionTitle>{t('util.bill')}</SectionTitle>
        <p className="font-display text-[2.5rem] font-semibold leading-none num">{bill !== undefined ? formatRM(bill, lang) : '—'}</p>
        {saving !== undefined && (
          <p className="mt-3 text-sm">
            <span className="text-muted">{t('util.savings')}: </span>
            <span className={cx('font-semibold num', saving >= 0 ? 'text-leaf' : 'text-alert')}>
              {saving >= 0 ? t('util.saving', { rm: formatRM(saving, lang) }) : t('util.extra', { rm: formatRM(-saving, lang) })}
            </span>
          </p>
        )}
        <p className="mt-4 text-xs text-muted">{t('util.billNote')}</p>
      </Card>

      <div className="lg:col-span-2">
        <UtilityTrend {...props} />
      </div>
      <UtilityTarget {...props} />
      <UtilityPoints {...props} />

      <Card className="lg:col-span-2">
        <SectionTitle>{t('elec.tips')}</SectionTitle>
        <ul className="grid gap-3 md:grid-cols-2">
          {ELECTRICITY_TIPS.map((tip, i) => (
            <li key={i} className="flex gap-3 text-ink-2">
              <Lightbulb size={18} className="mt-0.5 shrink-0 text-power" aria-hidden />
              {L(tip)}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
