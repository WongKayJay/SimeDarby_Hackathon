import { CircleCheck, Droplet, TriangleAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { TipList } from '../../components/TipList'
import { Button, Card, pageStack } from '../../components/ui'
import { UtilityDaily, UtilityOverview, UtilityTarget, UtilityTrend, WhatIf } from '../../components/Utility'
import { WATER_TIPS } from '../../data/tips'
import { formatDate, formatNumber } from '../../lib/dates'
import { useApp } from '../../store'

export default function Water() {
  const { t, lang, state, summaries, dispatch } = useApp()
  const navigate = useNavigate()
  const u = summaries.water
  const props = { kind: 'water' as const, u, tone: 'water' as const, unit: t('common.m3'), digits: 1 }
  const alert = summaries.alerts[0]

  return (
    <div className={pageStack}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <UtilityOverview {...props} />

        {alert ? (
          <section className="flex flex-col rounded-lg bg-alert-soft p-6 sm:p-7" role="alert">
            <p className="flex items-center gap-2 font-semibold text-alert">
              <TriangleAlert size={20} aria-hidden />
              {t('water.alertTitle', { date: formatDate(alert.date, lang) })}
            </p>
            <p className="mt-3 text-ink-2 num">
              {t('water.alertBody', { l: formatNumber(alert.litres, lang), x: formatNumber(alert.litres / alert.typical, lang, 1) })}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-6">
              <Button
                onClick={() =>
                  navigate('/services/new', {
                    state: {
                      category: 'leak',
                      description: t('req.leakPrefill', { date: formatDate(alert.date, lang), l: formatNumber(alert.litres, lang) }),
                    },
                  })
                }
              >
                {t('water.reportLeak')}
              </Button>
              <Button variant="ghost" onClick={() => dispatch({ type: 'dismissAlert', id: alert.id })}>
                {t('common.dismiss')}
              </Button>
            </div>
          </section>
        ) : (
          <Card className="flex items-center gap-3 text-ink-2">
            <CircleCheck size={20} className="text-leaf" aria-hidden /> {t('water.noAlerts')}
          </Card>
        )}
      </div>

      <UtilityTrend {...props} />
      <UtilityDaily
        u={u}
        daily={state.water.daily}
        tone="water"
        unit={t('common.litres')}
        digits={0}
        dailyTarget={(u.target * 1000) / u.daysTotal}
        alertDays={summaries.alerts.map((a) => a.date)}
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <WhatIf {...props} household={state.profile.householdSize} />
        <UtilityTarget {...props} />
      </div>
      <TipList title={t('water.tips')} tips={WATER_TIPS} icon={<Droplet size={18} className="text-water" aria-hidden />} />
    </div>
  )
}
