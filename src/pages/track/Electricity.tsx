import { Lightbulb } from 'lucide-react'
import { TipList } from '../../components/TipList'
import { Card, cx, pageStack } from '../../components/ui'
import { UtilityOverview, UtilityTarget, UtilityTrend } from '../../components/Utility'
import { ELECTRICITY_TIPS } from '../../data/tips'
import { electricityBill } from '../../lib/calc'
import { formatRM } from '../../lib/dates'
import { useApp } from '../../store'

export default function Electricity() {
  const { t, lang, summaries } = useApp()
  const u = summaries.electricity
  const props = { kind: 'electricity' as const, u, tone: 'power' as const, unit: t('common.kwh'), digits: 0 }
  const bill = u.projected !== undefined ? electricityBill(u.projected) : undefined
  const saving = bill !== undefined ? electricityBill(u.baseline) - bill : undefined

  return (
    <div className={pageStack}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <UtilityOverview {...props} />
        <Card>
          <p className="text-sm text-muted">{t('util.bill')}</p>
          <p className="mt-3 font-display text-[2.75rem] font-semibold leading-none num">{bill !== undefined ? formatRM(bill, lang) : '—'}</p>
          {saving !== undefined && (
            <p className={cx('mt-3 text-sm font-medium num', saving >= 0 ? 'text-leaf' : 'text-alert')}>
              {saving >= 0 ? t('util.saving', { rm: formatRM(saving, lang) }) : t('util.extra', { rm: formatRM(-saving, lang) })}
            </p>
          )}
          <p className="mt-6 text-xs text-muted">{t('util.billNote')}</p>
        </Card>
      </div>

      <UtilityTrend {...props} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <UtilityTarget {...props} />
        <TipList title={t('elec.tips')} tips={ELECTRICITY_TIPS} icon={<Lightbulb size={18} className="text-power" aria-hidden />} />
      </div>
    </div>
  )
}
